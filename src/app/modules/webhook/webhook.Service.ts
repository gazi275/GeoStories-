
import Stripe from "stripe";
import { stripe } from "../../../config/stripe";
import { prisma } from "../../../utils/prisma";
import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export const webHookService = catchAsync(async (
  req: Request,
  res: Response
): Promise<void> => {
  const sig = req.headers["stripe-signature"] as string;

  let event: Stripe.Event;
  try {
    // Construct the event with raw body parsing
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err: any) {
    console.error("\u26a0\ufe0f Webhook signature verification failed:", err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;

      if (!subscription.metadata?.userId) {
        res.status(400).send("Missing userId in metadata");
        return;
      }

      // Upsert subscription user info
      await prisma.subscriptionUser.upsert({
        where: { userId: subscription.metadata.userId },
        update: {
          subscriptionStatus: subscription.status === 'active' ? 'ACTIVE' : 'CANCELLED',
          subscriptionStart: new Date(
            subscription.billing_cycle_anchor * 1000
          ),
          subscriptionEnd: new Date(
            subscription.items.data[0].current_period_end * 1000
          ),
          subscriptionId: subscription.id,
          subscriptionPlanId: subscription.items?.data[0]?.plan?.id || "",
        },
        create: {
          userId: subscription.metadata.userId,
          subscriptionStatus: subscription.status === 'active' ? 'ACTIVE' : 'CANCELLED',
          subscriptionStart: new Date(
            subscription.items.data[0].current_period_start * 1000
          ),
          subscriptionEnd: new Date(
            subscription.items.data[0].current_period_end * 1000
          ),
          subscriptionPlanId: subscription.items?.data[0]?.plan?.id || "",
          subscriptionId: subscription.id,
        },
      });

      // ✅ Update User.isSubscribed based on subscription status
      await prisma.user.update({
        where: { id: subscription.metadata.userId },
        data: {
          isSubscribed: subscription.status === 'active',
        },
      });

      // await prisma.payment.create({
      //   data: {
      //     serviceId: subscription.metadata.userId,
      //     paymentId: subscription.latest_invoice?.payment_intent as string,
      //     amount: subscription.latest_invoice?.amount_due as number,
      //     status: subscription.latest_invoice?.status as string,
      //   },
      // });

      break;
    }

    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;

      // Try to get userId from metadata first, otherwise try to lookup by customer
      let userId = session.metadata?.userId as string | undefined;

      // If we don't have a subscription id in session, nothing to do here
      const subscriptionId = (session.subscription as string) || undefined;

      try {
        // If no userId, try to resolve user by customer id
        if (!userId && session.customer) {
          const customerId = session.customer as string;
          const user = await prisma.user.findFirst({ where: { customerId } });
          if (user) userId = user.id;
        }

        if (!subscriptionId) {
          console.warn("checkout.session.completed missing subscription id on session", session.id);
          break;
        }

        // Retrieve subscription from Stripe to get full details
        const stripeSubscription = await stripe.subscriptions.retrieve(subscriptionId, {
          expand: ["items.data.plan"],
        });

        const subscriptionObj = stripeSubscription as Stripe.Subscription;

        // If we have a userId, upsert subscriptionUser (same logic as other cases)
        if (userId) {
          const s: any = subscriptionObj as any;
          await prisma.subscriptionUser.upsert({
            where: { userId },
            update: {
              subscriptionStatus: subscriptionObj.status === 'active' ? 'ACTIVE' : 'CANCELLED',
              subscriptionStart: new Date(((s.items?.data?.[0]?.current_period_start) || 0) * 1000),
              subscriptionEnd: new Date(((s.items?.data?.[0]?.current_period_end) || 0) * 1000),
              subscriptionId: subscriptionObj.id,
              subscriptionPlanId: s.items?.data?.[0]?.plan?.id || "",
            },
            create: {
              userId,
              subscriptionStatus: subscriptionObj.status === 'active' ? 'ACTIVE' : 'CANCELLED',
              subscriptionStart: new Date(((s.items?.data?.[0]?.current_period_start) || 0) * 1000),
              subscriptionEnd: new Date(((s.items?.data?.[0]?.current_period_end) || 0) * 1000),
              subscriptionPlanId: s.items?.data?.[0]?.plan?.id || "",
              subscriptionId: subscriptionObj.id,
            },
          });

          // Create a simple notification to the user about successful checkout
          try {
            await prisma.notifications.create({
              data: {
                receiverId: userId,
                title: 'Subscription activated',
                body: `Your subscription is active. Next renewal: ${new Date(((subscriptionObj as any).items?.data?.[0]?.current_period_end || 0) * 1000).toISOString()}`,
              },
            });
          } catch (notifyErr: any) {
            console.error('Failed to create subscription notification:', notifyErr.message || notifyErr);
          }

          // ✅ Update User.isSubscribed to true
          await prisma.user.update({
            where: { id: userId },
            data: { isSubscribed: true },
          });
        }
      } catch (err: any) {
        console.error('Error handling checkout.session.completed:', err.message || err);
      }

      break;
    }

    case "invoice.payment_succeeded": {
      const invoice = event.data.object as Stripe.Invoice;

      // Try to resolve subscription and user
      try {
  const subscriptionId = ((invoice as any).subscription as string) || undefined;
        let userId: string | undefined = undefined;

        // Invoice may have metadata or customer
        if (invoice.metadata?.userId) {
          userId = invoice.metadata.userId as string;
        }

        if (!userId && invoice.customer) {
          const customerId = invoice.customer as string;
          const user = await prisma.user.findFirst({ where: { customerId } });
          if (user) userId = user.id;
        }

        // Mark subscription active/upsert if subscription present
        if (subscriptionId) {
          const stripeSubscription = await stripe.subscriptions.retrieve(subscriptionId, {
            expand: ["items.data.plan"],
          });

          const subscriptionObj = stripeSubscription as Stripe.Subscription;

          if (userId) {
            await prisma.subscriptionUser.upsert({
              where: { userId },
              update: (() => {
                const s: any = subscriptionObj as any;
                return {
                  subscriptionStatus: subscriptionObj.status === 'active' ? 'ACTIVE' : 'CANCELLED',
                  subscriptionStart: new Date(((s.items?.data?.[0]?.current_period_start) || 0) * 1000),
                  subscriptionEnd: new Date(((s.items?.data?.[0]?.current_period_end) || 0) * 1000),
                  subscriptionId: subscriptionObj.id,
                  subscriptionPlanId: s.items?.data?.[0]?.plan?.id || "",
                };
              })(),
              create: (() => {
                const s: any = subscriptionObj as any;
                return {
                  userId,
                  subscriptionStatus: subscriptionObj.status === 'active' ? 'ACTIVE' : 'CANCELLED',
                  subscriptionStart: new Date(((s.items?.data?.[0]?.current_period_start) || 0) * 1000),
                  subscriptionEnd: new Date(((s.items?.data?.[0]?.current_period_end) || 0) * 1000),
                  subscriptionPlanId: s.items?.data?.[0]?.plan?.id || "",
                  subscriptionId: subscriptionObj.id,
                };
              })(),
            });

            // Create a notification for successful payment
            try {
              await prisma.notifications.create({
                data: {
                  receiverId: userId,
                  title: 'Payment received',
                  body: `Payment of ${(invoice.amount_paid || 0) / 100} ${invoice.currency?.toUpperCase() || ''} succeeded for your subscription. Next renewal: ${new Date((invoice.lines?.data?.[0]?.period?.end || 0) * 1000).toISOString()}`,
                },
              });
            } catch (notifyErr: any) {
              console.error('Failed to create invoice payment notification:', notifyErr.message || notifyErr);
            }

            // ✅ Update User.isSubscribed to true (renewal payment succeeded)
            await prisma.user.update({
              where: { id: userId },
              data: { isSubscribed: true },
            });
          }
        }
      } catch (err: any) {
        console.error('Error handling invoice.payment_succeeded:', err.message || err);
      }

      break;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      console.warn("⚠️ Payment failed for invoice:", invoice.id);
      
      // Try to resolve user and mark subscription as inactive
      try {
        let userId: string | undefined = undefined;

        // Try to get userId from metadata
        if (invoice.metadata?.userId) {
          userId = invoice.metadata.userId as string;
        }

        // If no userId, try customer lookup
        if (!userId && invoice.customer) {
          const customerId = invoice.customer as string;
          const user = await prisma.user.findFirst({ where: { customerId } });
          if (user) userId = user.id;
        }

        if (userId) {
          // ❌ Update User.isSubscribed to false
          await prisma.user.update({
            where: { id: userId },
            data: { isSubscribed: false },
          });

          // Send notification about failed payment
          await prisma.notifications.create({
            data: {
              receiverId: userId,
              title: 'Payment failed',
              body: `Your subscription payment of ${(invoice.amount_due || 0) / 100} ${invoice.currency?.toUpperCase() || ''} failed. Please update your payment method.`,
            },
          });
        }
      } catch (err: any) {
        console.error('Error handling invoice.payment_failed:', err.message || err);
      }

      break;
    }

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  // ✅ Always end the response without returning it
  res.status(200).json({ received: true });
});
