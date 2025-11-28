# Stripe Subscription Payment - Visual Flow Chart

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          STRIPE SUBSCRIPTION FLOW                            │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐
│   PHASE 1    │  ADMIN SETUP (One-time)
└──────────────┘
     │
     │  POST /api/v1/subscriptions
     │  {
     │    name: "Premium Plan",
     │    price: 9.99,
     │    currency: "usd",
     │    interval: "month"
     │  }
     ↓
┌─────────────────────────────┐
│  Subscription Plan Created  │
│  - Stripe Product Created   │
│  - Stripe Price Created     │
│  - Saved to Database        │
└─────────────────────────────┘


┌──────────────┐
│   PHASE 2    │  USER SUBSCRIPTION FLOW
└──────────────┘
     │
     │  1️⃣ User Browses Plans
     │
     ├─→ GET /api/v1/subscriptions
     │   Response: [ { id, name, price, ... } ]
     │
     ↓
┌─────────────────────┐
│  User Selects Plan  │
│  Clicks "Subscribe" │
└─────────────────────┘
     │
     │  2️⃣ Create Checkout Session
     │
     ├─→ POST /api/v1/subscriptions/checkout-session
     │   {
     │     subscriptionPlanId: "plan_xxx",
     │     successUrl: "https://app.com/success",
     │     cancelUrl: "https://app.com/cancel"
     │   }
     │
     │   Response: {
     │     url: "https://checkout.stripe.com/pay/cs_test_...",
     │     id: "cs_test_..."
     │   }
     │
     ↓
┌──────────────────────────────┐
│  Frontend Redirects to URL   │
│  window.location.href = url  │
└──────────────────────────────┘
     │
     │  3️⃣ User on Stripe Checkout Page
     │
     ↓
┌──────────────────────────────────────┐
│         STRIPE CHECKOUT PAGE         │
│  ┌──────────────────────────────┐   │
│  │  Premium Plan - $9.99/month  │   │
│  ├──────────────────────────────┤   │
│  │  Card: [4242 4242 4242 4242] │   │
│  │  Expiry: [12/26]             │   │
│  │  CVC: [123]                  │   │
│  └──────────────────────────────┘   │
│         [Complete Payment]           │
└──────────────────────────────────────┘
     │
     │  4️⃣ User Completes Payment
     │
     ↓
┌─────────────────────────────────────┐
│      STRIPE PROCESSES PAYMENT       │
│  ✅ Payment Successful              │
│  ✅ Subscription Created            │
│  ✅ Invoice Generated               │
└─────────────────────────────────────┘
     │
     ├──────────────────┬──────────────────┐
     │                  │                  │
     ↓                  ↓                  ↓
  WEBHOOK           WEBHOOK           REDIRECT USER
     │                  │                  │
     │                  │                  ├─→ successUrl
     │                  │                      with session_id
     │                  │
     │  5️⃣ Events Sent to Backend
     │
┌────┴──────────────────┴──────┐
│   POST /webhook/stripe-webhook│
│   Event: checkout.session.    │
│          completed             │
└───────────────────────────────┘
     │
     │  Backend:
     │  - Verify signature ✅
     │  - Get subscription from Stripe
     │  - Find user by userId/customerId
     │
     ↓
┌─────────────────────────────────┐
│   UPSERT SubscriptionUser       │
│   {                             │
│     userId: "user_123",         │
│     subscriptionId: "sub_xxx",  │
│     status: "ACTIVE",           │
│     start: "2025-11-28",        │
│     end: "2025-12-28"           │
│   }                             │
└─────────────────────────────────┘
     │
     ↓
┌─────────────────────────────────┐
│   CREATE Notification           │
│   {                             │
│     receiverId: "user_123",     │
│     title: "Subscription active"│
│     body: "Next renewal: ..."   │
│   }                             │
└─────────────────────────────────┘


┌──────────────────────────────┐
│   POST /webhook/stripe-webhook│
│   Event: invoice.payment_     │
│          succeeded             │
└───────────────────────────────┘
     │
     │  Backend:
     │  - Mark subscription ACTIVE
     │  - Update period dates
     │  - Create payment notification
     │
     ↓
┌─────────────────────────────────┐
│   UPDATE Database               │
│   ✅ Subscription confirmed     │
│   ✅ User notified              │
└─────────────────────────────────┘


┌──────────────┐
│   PHASE 3    │  USER VERIFIES SUBSCRIPTION
└──────────────┘
     │
     │  6️⃣ Check Subscription Status
     │
     ├─→ GET /api/v1/subscriptions/my-subscription
     │
     │   Response: {
     │     subscriptionStatus: "ACTIVE",
     │     subscriptionStart: "2025-11-28",
     │     subscriptionEnd: "2025-12-28",
     │     subscriptionPlan: { ... }
     │   }
     │
     ↓
┌─────────────────────────────┐
│  Frontend Shows:            │
│  ✅ "You're subscribed!"    │
│  ✅ Premium features enabled│
│  📅 Next billing: 2025-12-28│
└─────────────────────────────┘


┌──────────────┐
│   PHASE 4    │  RECURRING PAYMENTS (AUTOMATIC)
└──────────────┘
     │
     │  (30 days later...)
     │
     ↓
┌─────────────────────────────────┐
│  STRIPE AUTO-CHARGES CUSTOMER   │
│  - Uses saved payment method    │
│  - Creates new invoice          │
│  - Charges $9.99                │
└─────────────────────────────────┘
     │
     ├─→ Sends webhook event:
     │   invoice.payment_succeeded
     │
     ↓
┌─────────────────────────────────┐
│   Backend Updates:              │
│   - Subscription still ACTIVE   │
│   - New period: 2025-12-28 to   │
│                 2026-01-28      │
│   - Creates payment notification│
└─────────────────────────────────┘
     │
     ↓
┌─────────────────────────────────┐
│   User Receives Notification:   │
│   "Payment received - $9.99"    │
│   "Next renewal: 2026-01-28"    │
└─────────────────────────────────┘


┌──────────────┐
│  OPTIONAL    │  CANCEL SUBSCRIPTION
└──────────────┘
     │
     │  POST /api/v1/subscriptions/cancel
     │  { cancelAtPeriodEnd: true }
     │
     ↓
┌─────────────────────────────────┐
│  Stripe Cancels Subscription:   │
│  - Remains active until end     │
│  - No more renewals             │
│  - Webhook: subscription.updated│
└─────────────────────────────────┘
     │
     ↓
┌─────────────────────────────────┐
│  Backend Updates:               │
│  - status: still ACTIVE         │
│  - cancelAtPeriodEnd: true      │
│  - Will expire: 2026-01-28      │
└─────────────────────────────────┘


═══════════════════════════════════════════════════════════════════════

                         ERROR SCENARIOS

═══════════════════════════════════════════════════════════════════════

❌ Payment Failed
┌─────────────────────────────────┐
│  Stripe: Payment Declined       │
│  - Card declined / expired      │
│  - Insufficient funds           │
└─────────────────────────────────┘
     │
     ├─→ Webhook: invoice.payment_failed
     │
     ↓
┌─────────────────────────────────┐
│  Backend:                       │
│  - Logs error                   │
│  - Can notify user              │
│  - Stripe retries automatically │
└─────────────────────────────────┘


❌ User Cancels on Checkout
┌─────────────────────────────────┐
│  User clicks "Back" or closes   │
└─────────────────────────────────┘
     │
     ├─→ Stripe redirects to cancelUrl
     │
     ↓
┌─────────────────────────────────┐
│  Frontend: Show "Cancelled"     │
│  - No payment made              │
│  - No subscription created      │
│  - User can try again           │
└─────────────────────────────────┘


═══════════════════════════════════════════════════════════════════════

                    API ENDPOINTS SUMMARY

═══════════════════════════════════════════════════════════════════════

Admin APIs:
  POST   /api/v1/subscriptions              → Create plan
  GET    /api/v1/subscriptions              → List plans
  GET    /api/v1/subscriptions/:id          → Get plan details
  PATCH  /api/v1/subscriptions/:id          → Update plan
  DELETE /api/v1/subscriptions/:id          → Delete plan

User APIs:
  POST   /api/v1/subscriptions/checkout-session  → Start payment
  GET    /api/v1/subscriptions/my-subscription   → Check status
  POST   /api/v1/subscriptions/cancel            → Cancel sub
  POST   /api/v1/subscriptions/change-plan       → Change plan

Webhook:
  POST   /api/v1/webhook/stripe-webhook     → Stripe events


═══════════════════════════════════════════════════════════════════════

                        DATABASE MODELS

═══════════════════════════════════════════════════════════════════════

Subscription (Plans):
  - id
  - name
  - price
  - stripePriceId ← Used in checkout
  - stripeProductId
  - interval (month/year)
  - status (ACTIVE/BLOCKED)

SubscriptionUser (Active Subscriptions):
  - userId ← Links to User
  - subscriptionId ← Stripe subscription ID
  - subscriptionPlanId ← Links to plan
  - subscriptionStatus (ACTIVE/CANCELLED)
  - subscriptionStart
  - subscriptionEnd
  - paymentMethodId

User:
  - id
  - email
  - customerId ← Stripe customer ID
  - subscriptionPlan (BASIC/PRO/EXPIRED)
  - isSubscribed

Notifications:
  - receiverId
  - title
  - body
  - read


═══════════════════════════════════════════════════════════════════════

                      KEY IMPLEMENTATION POINTS

═══════════════════════════════════════════════════════════════════════

✅ Stripe Checkout handles payment UI
✅ No sensitive card data touches your server
✅ Webhooks keep database in sync
✅ Recurring billing automatic
✅ Signature verification for security
✅ Test mode for development
✅ Supports plan changes & cancellations
✅ Proper error handling
✅ User notifications
✅ Idempotent webhook handling


═══════════════════════════════════════════════════════════════════════

                        TESTING CHECKLIST

═══════════════════════════════════════════════════════════════════════

□ Admin can create plans
□ User can see available plans
□ Checkout session creates successfully
□ Redirect to Stripe works
□ Test payment completes
□ Webhook receives events
□ Database updates correctly
□ User sees active subscription
□ Recurring payment works (use Stripe CLI to trigger)
□ Cancellation works
□ Plan change works
□ Payment failure handled


═══════════════════════════════════════════════════════════════════════

                   PRODUCTION DEPLOYMENT

═══════════════════════════════════════════════════════════════════════

1. Replace test keys with live keys
2. Configure webhook in Stripe dashboard
3. Point webhook to: https://yourdomain.com/api/v1/webhook/stripe-webhook
4. Copy webhook secret to STRIPE_WEBHOOK_SECRET
5. Test in Stripe test mode first
6. Monitor Stripe dashboard events
7. Set up email notifications
8. Configure retry logic in Stripe


═══════════════════════════════════════════════════════════════════════
```
