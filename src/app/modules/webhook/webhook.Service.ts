
import Stripe from "stripe";
import { stripe } from "../../../config/stripe";
import { prisma } from "../../../utils/prisma";
import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync";
import { addEmailJob, addNotificationJob } from "../../../utils/queue";
import { CacheService } from "../../../utils/redis";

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

      // Try to get userId from metadata first, otherwise lookup by customer
      let userId = subscription.metadata?.userId as string | undefined;

      if (!userId && subscription.customer) {
        const customerId = subscription.customer as string;
        const user = await prisma.user.findFirst({ where: { customerId } });
        if (user) userId = user.id;
      }

      if (!userId) {
        console.warn(`⚠️ Could not resolve userId for subscription ${subscription.id}`);
        res.status(400).send("Missing userId in metadata and could not resolve from customer");
        return;
      }

      // Get subscriptionPlanId from metadata (MongoDB ObjectID from local database)
      // If not in metadata, try to find it by Stripe price ID
      let subscriptionPlanId = subscription.metadata?.subscriptionPlanId;

      if (!subscriptionPlanId) {
        // Fallback: lookup by Stripe price ID
        const stripePriceId = subscription.items?.data?.[0]?.price?.id;
        if (stripePriceId) {
          const plan = await prisma.subscription.findFirst({
            where: { stripePriceId },
            select: { id: true },
          });
          if (plan) subscriptionPlanId = plan.id;
        }
      }

      if (!subscriptionPlanId) {
        console.warn(`⚠️ Could not resolve subscriptionPlanId for subscription ${subscription.id}`);
        res.status(400).send("Missing subscriptionPlanId in metadata and could not resolve from Stripe price");
        return;
      }

      // Upsert subscription user info
      await prisma.subscriptionUser.upsert({
        where: { userId },
        update: {
          subscriptionStatus: subscription.status === 'active' ? 'ACTIVE' : 'CANCELLED',
          subscriptionStart: new Date(
            subscription.billing_cycle_anchor * 1000
          ),
          subscriptionEnd: new Date(
            subscription.items.data[0].current_period_end * 1000
          ),
          subscriptionId: subscription.id,
          subscriptionPlanId: subscriptionPlanId,
        },
        create: {
          userId,
          subscriptionStatus: subscription.status === 'active' ? 'ACTIVE' : 'CANCELLED',
          subscriptionStart: new Date(
            subscription.items.data[0].current_period_start * 1000
          ),
          subscriptionEnd: new Date(
            subscription.items.data[0].current_period_end * 1000
          ),
          subscriptionPlanId: subscriptionPlanId,
          subscriptionId: subscription.id,
        },
      });

      // Update user based on event type
      if (event.type === "customer.subscription.deleted") {
        // ✅ Update User.isSubscribed to false and subscriptionPlan to EXPIRED
        await prisma.user.update({
          where: { id: userId },
          data: {
            isSubscribed: false,
            subscriptionPlan: "EXPIRED",
          },
        });
      } else if (subscription.status === 'active') {
        // ✅ Update User.isSubscribed to true and subscriptionPlan to PRO (for created/updated)
        await prisma.user.update({
          where: { id: userId },
          data: {
            isSubscribed: true,
            subscriptionPlan: "PRO",
          },
        });
      }

      // Clear user and subscription caches
      await CacheService.deletePattern(`cache:*/api/v1/users/me*`);
      await CacheService.deletePattern(`cache:*/api/v1/users/${userId}*`);
      await CacheService.deletePattern(`cache:*/api/v1/subscriptions/my-subscription*`);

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
          // Check if user already has an active subscription
          const existingSubscription = await prisma.subscriptionUser.findUnique({
            where: { userId },
            include: { subscriptionPlan: true },
          });

          if (existingSubscription && existingSubscription.subscriptionStatus === "ACTIVE") {
            console.warn(`User ${userId} already has an active subscription. Skipping checkout session.`);
            break;
          }

          const s: any = subscriptionObj as any;
          const subscriptionUser = await prisma.subscriptionUser.upsert({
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
            include: {
              subscriptionPlan: true,
              userDetails: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                },
              },
            },
          });

          // Send email notification
          const user = subscriptionUser.userDetails;
          if (user && user.email && subscriptionUser.subscriptionPlan) {
            await addEmailJob({
              to: user.email,
              subject: "🎉 Subscription Activated Successfully!",
              html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                  <h2 style="color: #4F46E5;">Welcome to Premium!</h2>
                  <p>Dear ${user.name || "Valued Customer"},</p>
                  <p>Your subscription to <strong>${subscriptionUser.subscriptionPlan.name}</strong> has been activated successfully!</p>
                  
                  <div style="background-color: #F3F4F6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h3 style="margin-top: 0;">Subscription Details:</h3>
                    <p><strong>Plan:</strong> ${subscriptionUser.subscriptionPlan.name}</p>
                    <p><strong>Price:</strong> $${subscriptionUser.subscriptionPlan.price} ${subscriptionUser.subscriptionPlan.currency.toUpperCase()}</p>
                    <p><strong>Start Date:</strong> ${new Date(subscriptionUser.subscriptionStart).toLocaleDateString()}</p>
                    <p><strong>Next Billing:</strong> ${new Date(subscriptionUser.subscriptionEnd).toLocaleDateString()}</p>
                  </div>

                  <p>You now have access to all premium features!</p>
                  <p>Thank you for subscribing!</p>
                  
                  <p style="color: #6B7280; font-size: 12px; margin-top: 30px;">
                    If you have any questions, please contact our support team.
                  </p>
                </div>
              `,
            });
          }

          // Send in-app notification
          await addNotificationJob({
            userId,
            title: "🎉 Subscription Activated!",
            body: subscriptionUser.subscriptionPlan 
              ? `Your ${subscriptionUser.subscriptionPlan.name} subscription is now active. Enjoy premium features!`
              : "Your subscription is now active. Enjoy premium features!",
            data: {
              type: "SUBSCRIPTION_ACTIVATED",
              subscriptionId: subscriptionUser.id,
              planName: subscriptionUser.subscriptionPlan?.name,
            },
          });

          // ✅ Update User.isSubscribed and subscriptionPlan to true
          await prisma.user.update({
            where: { id: userId },
            data: { 
              isSubscribed: true,
              subscriptionPlan: "PRO",
            },
          });

          // Clear user and subscription caches
          await CacheService.deletePattern(`cache:*/api/v1/users/me*`);
          await CacheService.deletePattern(`cache:*/api/v1/users/${userId}*`);
          await CacheService.deletePattern(`cache:*/api/v1/subscriptions/my-subscription*`);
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
            // Get subscriptionPlanId from metadata or lookup by Stripe price ID
            let subscriptionPlanId = subscriptionObj.metadata?.subscriptionPlanId;

            if (!subscriptionPlanId) {
              const stripePriceId = subscriptionObj.items?.data?.[0]?.price?.id;
              if (stripePriceId) {
                const plan = await prisma.subscription.findFirst({
                  where: { stripePriceId },
                  select: { id: true },
                });
                if (plan) subscriptionPlanId = plan.id;
              }
            }

            if (!subscriptionPlanId) {
              console.warn(`⚠️ Could not resolve subscriptionPlanId for invoice ${invoice.id}`);
              break;
            }

            await prisma.subscriptionUser.upsert({
              where: { userId },
              update: (() => {
                const s: any = subscriptionObj as any;
                return {
                  subscriptionStatus: subscriptionObj.status === 'active' ? 'ACTIVE' : 'CANCELLED',
                  subscriptionStart: new Date(((s.items?.data?.[0]?.current_period_start) || 0) * 1000),
                  subscriptionEnd: new Date(((s.items?.data?.[0]?.current_period_end) || 0) * 1000),
                  subscriptionId: subscriptionObj.id,
                  subscriptionPlanId: subscriptionPlanId,
                };
              })(),
              create: (() => {
                const s: any = subscriptionObj as any;
                return {
                  userId,
                  subscriptionStatus: subscriptionObj.status === 'active' ? 'ACTIVE' : 'CANCELLED',
                  subscriptionStart: new Date(((s.items?.data?.[0]?.current_period_start) || 0) * 1000),
                  subscriptionEnd: new Date(((s.items?.data?.[0]?.current_period_end) || 0) * 1000),
                  subscriptionPlanId: subscriptionPlanId,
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

            // Clear user and subscription caches
            await CacheService.deletePattern(`cache:*/api/v1/users/me*`);
            await CacheService.deletePattern(`cache:*/api/v1/users/${userId}*`);
            await CacheService.deletePattern(`cache:*/api/v1/subscriptions/my-subscription*`);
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

          // Clear user and subscription caches
          await CacheService.deletePattern(`cache:*/api/v1/users/me*`);
          await CacheService.deletePattern(`cache:*/api/v1/users/${userId}*`);
          await CacheService.deletePattern(`cache:*/api/v1/subscriptions/my-subscription*`);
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
