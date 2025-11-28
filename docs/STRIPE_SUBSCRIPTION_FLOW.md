# Stripe Subscription Payment Flow - Complete Guide

## Overview
This guide explains the complete subscription payment flow using Stripe Checkout Session and Webhooks. This is the **recommended best practice** for handling recurring subscriptions.

## Architecture

```
Frontend → Backend API → Stripe Checkout → Payment → Webhook → Database Update
```

## Flow Diagram

```
1. Admin creates subscription plans
2. User selects a plan
3. Backend creates Stripe Checkout Session
4. Frontend redirects user to Stripe Checkout
5. User completes payment on Stripe
6. Stripe creates subscription automatically
7. Stripe sends webhook events to backend
8. Backend updates database and notifies user
9. Recurring payments handled automatically by Stripe
```

---

## Step-by-Step API Flow

### STEP 1: Admin Creates Subscription Plans (One-time setup)

**Endpoint:** `POST /api/v1/subscriptions`

**Auth:** Admin/Super Admin only

**Request Body:**
```json
{
  "name": "Premium Plan",
  "price": 9.99,
  "discount": 0,
  "description": "Access to premium features",
  "currency": "usd",
  "interval": "month"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Subscription created successfully with Stripe integration",
  "data": {
    "id": "plan_id_123",
    "name": "Premium Plan",
    "stripeProductId": "prod_xxx",
    "stripePriceId": "price_xxx",
    "price": 9.99,
    "discount": 0,
    "actualPrice": 9.99,
    "description": "Access to premium features",
    "currency": "usd",
    "interval": "month",
    "status": "ACTIVE",
    "createdAt": "2025-11-28T10:00:00.000Z"
  }
}
```

**What happens:**
- Creates product in Stripe
- Creates price in Stripe
- Saves plan to database
- Returns plan with `stripePriceId` (needed for checkout)

---

### STEP 2: Get Available Subscription Plans

**Endpoint:** `GET /api/v1/subscriptions`

**Auth:** Not required (public endpoint)

**Query Parameters:**
- `page` (optional): Page number, default 1
- `limit` (optional): Items per page, default 10

**Response:**
```json
{
  "success": true,
  "message": "Subscriptions retrieved successfully",
  "data": {
    "subscriptions": [
      {
        "id": "plan_id_123",
        "name": "Premium Plan",
        "price": 9.99,
        "actualPrice": 9.99,
        "description": "Access to premium features",
        "currency": "usd",
        "interval": "month",
        "status": "ACTIVE"
      }
    ],
    "totalSubscriptions": 1,
    "currentPage": 1,
    "totalPages": 1
  }
}
```

**Frontend Action:**
- Display available plans to user
- Let user select a plan
- Save selected `plan.id` for next step

---

### STEP 3: Create Checkout Session (Start Payment Flow)

**Endpoint:** `POST /api/v1/subscriptions/checkout-session`

**Auth:** Required (User must be logged in)

**Headers:**
```
Authorization: Bearer <user_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "subscriptionPlanId": "plan_id_123",
  "successUrl": "https://your-frontend.com/subscription-success?session_id={CHECKOUT_SESSION_ID}",
  "cancelUrl": "https://your-frontend.com/subscription-cancelled"
}
```

**Important Notes:**
- `{CHECKOUT_SESSION_ID}` is a Stripe placeholder that will be replaced with actual session ID
- `successUrl`: Where Stripe redirects after successful payment
- `cancelUrl`: Where Stripe redirects if user cancels

**Response:**
```json
{
  "success": true,
  "message": "Checkout session created",
  "data": {
    "url": "https://checkout.stripe.com/pay/cs_test_...",
    "id": "cs_test_..."
  }
}
```

**Frontend Action:**
```javascript
// After receiving response
const { url } = response.data;

// Redirect user to Stripe Checkout (full page redirect)
window.location.href = url;

// OR using Stripe.js
const stripe = Stripe('your_publishable_key');
stripe.redirectToCheckout({ sessionId: response.data.id });
```

---

### STEP 4: User Completes Payment on Stripe

**What happens:**
1. User is on Stripe's secure checkout page
2. User enters card details (test card: 4242 4242 4242 4242)
3. User completes payment
4. Stripe creates a subscription automatically
5. Stripe redirects to your `successUrl`

**No API call needed** - this is handled by Stripe

---

### STEP 5: Webhook Events (Automatic - Backend Only)

**Endpoint:** `POST /api/v1/webhook/stripe-webhook`

**Auth:** Stripe signature verification

**Events Handled:**

#### Event 1: `checkout.session.completed`
Triggered when payment is successful.

**What backend does:**
1. Verifies webhook signature
2. Retrieves subscription from Stripe
3. Creates/updates `SubscriptionUser` in database
4. Creates notification for user
5. Updates user's subscription status

**Database Changes:**
```javascript
// Creates/Updates SubscriptionUser
{
  userId: "user_id",
  subscriptionId: "sub_xxx", // Stripe subscription ID
  subscriptionPlanId: "plan_id_123",
  subscriptionStatus: "ACTIVE",
  subscriptionStart: "2025-11-28T10:00:00.000Z",
  subscriptionEnd: "2025-12-28T10:00:00.000Z"
}

// Creates Notification
{
  receiverId: "user_id",
  title: "Subscription activated",
  body: "Your subscription is active. Next renewal: 2025-12-28..."
}
```

#### Event 2: `invoice.payment_succeeded`
Triggered on first payment and every recurring payment.

**What backend does:**
1. Updates subscription status to ACTIVE
2. Updates subscription end date
3. Creates payment notification

#### Event 3: `invoice.payment_failed`
Triggered when payment fails (card declined, expired, etc.)

**What backend does:**
1. Logs the failure
2. Can notify user (extend this as needed)

#### Event 4: `customer.subscription.updated`
Triggered when subscription is modified (plan change, cancel, etc.)

**What backend does:**
1. Updates subscription status in database
2. Updates period start/end dates

**No frontend action needed** - webhooks run automatically on backend

---

### STEP 6: Check Subscription Status (After Payment)

**Endpoint:** `GET /api/v1/subscriptions/my-subscription`

**Auth:** Required

**Headers:**
```
Authorization: Bearer <user_token>
```

**Response (Active subscription):**
```json
{
  "success": true,
  "message": "Subscription retrieved successfully",
  "data": {
    "id": "subscription_user_id",
    "userId": "user_id",
    "subscriptionId": "sub_xxx",
    "subscriptionPlanId": "plan_id_123",
    "subscriptionStatus": "ACTIVE",
    "subscriptionStart": "2025-11-28T10:00:00.000Z",
    "subscriptionEnd": "2025-12-28T10:00:00.000Z",
    "subscriptionPlan": {
      "id": "plan_id_123",
      "name": "Premium Plan",
      "price": 9.99,
      "currency": "usd",
      "interval": "month"
    },
    "stripeStatus": "active",
    "currentPeriodEnd": "2025-12-28T10:00:00.000Z",
    "cancelAtPeriodEnd": false
  }
}
```

**Response (No subscription):**
```json
{
  "success": true,
  "message": "No active subscription",
  "data": null
}
```

**Frontend Action:**
- Check if user has active subscription
- Show subscription details
- Enable/disable premium features based on status

---

### STEP 7: Cancel Subscription (Optional)

**Endpoint:** `POST /api/v1/subscriptions/cancel`

**Auth:** Required

**Request Body:**
```json
{
  "cancelAtPeriodEnd": true
}
```

**Options:**
- `cancelAtPeriodEnd: true` - Subscription remains active until end of billing period
- `cancelAtPeriodEnd: false` - Subscription cancelled immediately

**Response:**
```json
{
  "success": true,
  "message": "Subscription will be canceled at the end of billing period",
  "data": {
    "subscriptionStatus": "ACTIVE",
    "cancelAtPeriodEnd": true
  }
}
```

---

### STEP 8: Change Subscription Plan (Optional)

**Endpoint:** `POST /api/v1/subscriptions/change-plan`

**Auth:** Required

**Request Body:**
```json
{
  "newSubscriptionPlanId": "new_plan_id_456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Subscription plan updated successfully",
  "data": {
    "subscriptionPlanId": "new_plan_id_456",
    "subscriptionStatus": "ACTIVE"
  }
}
```

**What happens:**
- Stripe calculates prorated amount
- Updates subscription immediately
- Charges/credits difference

---

## Complete Frontend Flow Example

```javascript
// 1. Get available plans
async function getPlans() {
  const response = await fetch('/api/v1/subscriptions');
  const data = await response.json();
  return data.data.subscriptions;
}

// 2. User selects plan and clicks "Subscribe"
async function subscribeToPlan(planId) {
  const response = await fetch('/api/v1/subscriptions/checkout-session', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      subscriptionPlanId: planId,
      successUrl: `${window.location.origin}/subscription-success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${window.location.origin}/subscription-cancelled`
    })
  });
  
  const data = await response.json();
  
  // Redirect to Stripe Checkout
  window.location.href = data.data.url;
}

// 3. On success page (after Stripe redirect)
async function handleSubscriptionSuccess() {
  // Optional: Get session_id from URL
  const params = new URLSearchParams(window.location.search);
  const sessionId = params.get('session_id');
  
  // Check subscription status
  const response = await fetch('/api/v1/subscriptions/my-subscription', {
    headers: {
      'Authorization': `Bearer ${userToken}`
    }
  });
  
  const data = await response.json();
  
  if (data.data && data.data.subscriptionStatus === 'ACTIVE') {
    // Show success message
    // Enable premium features
    console.log('Subscription active!', data.data);
  } else {
    // Webhook might not have processed yet
    // Retry after a few seconds or show "Processing..." message
  }
}

// 4. Check subscription status (on app load)
async function checkSubscription() {
  const response = await fetch('/api/v1/subscriptions/my-subscription', {
    headers: {
      'Authorization': `Bearer ${userToken}`
    }
  });
  
  const data = await response.json();
  
  if (data.data) {
    // User has active subscription
    enablePremiumFeatures();
  } else {
    // User doesn't have subscription
    showSubscriptionPlans();
  }
}

// 5. Cancel subscription
async function cancelSubscription(cancelImmediately = false) {
  const response = await fetch('/api/v1/subscriptions/cancel', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      cancelAtPeriodEnd: !cancelImmediately
    })
  });
  
  const data = await response.json();
  console.log('Cancellation result:', data);
}
```

---

## Environment Variables Required

```env
# Stripe Keys
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Your backend URL
API_URL=http://localhost:3000

# Database
DATABASE_URL=mongodb://...
```

---

## Testing Locally

### 1. Install Stripe CLI
```powershell
# Download from: https://stripe.com/docs/stripe-cli
# Or use scoop
scoop install stripe
```

### 2. Login to Stripe
```powershell
stripe login
```

### 3. Forward Webhooks to Local Server
```powershell
stripe listen --forward-to localhost:3000/api/v1/webhook/stripe-webhook
```

**Output:**
```
> Ready! Your webhook signing secret is whsec_... (^C to quit)
```

**Copy the webhook secret and add to `.env`:**
```env
STRIPE_WEBHOOK_SECRET=whsec_...
```

### 4. Start Your Backend
```powershell
npm run dev
```

### 5. Test the Flow

**A. Create a plan (using Postman/curl):**
```powershell
curl -X POST http://localhost:3000/api/v1/subscriptions `
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" `
  -H "Content-Type: application/json" `
  -d '{
    "name": "Test Plan",
    "price": 9.99,
    "description": "Test subscription",
    "currency": "usd",
    "interval": "month"
  }'
```

**B. Create checkout session:**
```powershell
curl -X POST http://localhost:3000/api/v1/subscriptions/checkout-session `
  -H "Authorization: Bearer YOUR_USER_TOKEN" `
  -H "Content-Type: application/json" `
  -d '{
    "subscriptionPlanId": "PLAN_ID_FROM_STEP_A",
    "successUrl": "http://localhost:3000/success?session_id={CHECKOUT_SESSION_ID}",
    "cancelUrl": "http://localhost:3000/cancel"
  }'
```

**C. Open the returned URL in browser**

**D. Use test card:**
- Card: `4242 4242 4242 4242`
- Expiry: Any future date
- CVC: Any 3 digits
- ZIP: Any 5 digits

**E. Watch webhook events in terminal:**
```
[200] POST /api/v1/webhook/stripe-webhook [evt_xxx]
  checkout.session.completed
[200] POST /api/v1/webhook/stripe-webhook [evt_yyy]
  invoice.payment_succeeded
[200] POST /api/v1/webhook/stripe-webhook [evt_zzz]
  customer.subscription.created
```

**F. Verify in database:**
```javascript
// Check SubscriptionUser collection
db.SubscriptionUser.find({ userId: "USER_ID" })

// Check Notifications
db.Notifications.find({ receiverId: "USER_ID" })
```

---

## Test Cards (Stripe Test Mode)

| Card Number         | Scenario               |
|---------------------|------------------------|
| 4242424242424242    | Success                |
| 4000000000000002    | Card declined          |
| 4000000000009995    | Insufficient funds     |
| 4000000000000069    | Expired card           |
| 4000002500003155    | Requires authentication |

---

## Recurring Payments (Automatic)

Once subscription is active, Stripe automatically:

1. **Charges customer every billing period** (month/year)
2. **Sends `invoice.payment_succeeded`** on successful payment
3. **Sends `invoice.payment_failed`** if payment fails
4. **Retries failed payments** (configurable in Stripe dashboard)
5. **Cancels subscription** after max retries (configurable)

**You don't need to do anything** - webhook handles it automatically!

---

## API Summary Table

| Step | Endpoint | Method | Auth | Purpose |
|------|----------|--------|------|---------|
| 1 | `/api/v1/subscriptions` | POST | Admin | Create subscription plan |
| 2 | `/api/v1/subscriptions` | GET | None | Get available plans |
| 3 | `/api/v1/subscriptions/checkout-session` | POST | User | Create checkout session |
| 4 | (Stripe Checkout) | - | - | User completes payment |
| 5 | `/api/v1/webhook/stripe-webhook` | POST | Stripe | Webhook events (auto) |
| 6 | `/api/v1/subscriptions/my-subscription` | GET | User | Check subscription status |
| 7 | `/api/v1/subscriptions/cancel` | POST | User | Cancel subscription |
| 8 | `/api/v1/subscriptions/change-plan` | POST | User | Change plan |

---

## Webhook Events Timeline

```
Payment Flow:
1. checkout.session.completed (immediate)
2. customer.subscription.created (immediate)
3. invoice.payment_succeeded (immediate)

Monthly Recurring:
1. invoice.created (3 days before renewal)
2. invoice.payment_succeeded (on renewal date)
3. customer.subscription.updated (if changed)

Cancellation:
1. customer.subscription.updated (when cancelled)
2. customer.subscription.deleted (at period end or immediate)
```

---

## Error Handling

### Payment Failed
```javascript
// Webhook receives: invoice.payment_failed
// Backend can:
// 1. Update subscription status
// 2. Notify user via email/push notification
// 3. Show "Payment failed" in user dashboard
```

### Webhook Missed
```javascript
// Stripe retries webhooks automatically
// If all retries fail:
// 1. Check Stripe dashboard for failed events
// 2. Manually sync subscription status
// 3. Use Stripe API to verify subscription
```

### Session Expired
```javascript
// Checkout sessions expire after 24 hours
// User needs to create new session
// Frontend should handle this by calling checkout-session again
```

---

## Security Best Practices

1. **Always verify webhook signatures** ✅ (Already implemented)
2. **Use HTTPS in production** ⚠️ (Configure on deployment)
3. **Store Stripe keys securely** ✅ (In environment variables)
4. **Validate user has active subscription** before giving access
5. **Use Stripe test mode** for development ✅
6. **Rate limit API endpoints** ✅ (Already configured)

---

## Production Deployment Checklist

- [ ] Replace test Stripe keys with live keys
- [ ] Configure production webhook endpoint in Stripe dashboard
- [ ] Set `STRIPE_WEBHOOK_SECRET` from production webhook
- [ ] Use HTTPS for all endpoints
- [ ] Set correct `successUrl` and `cancelUrl` (production URLs)
- [ ] Test with real cards in test mode first
- [ ] Monitor Stripe dashboard for events
- [ ] Set up email notifications for failed payments
- [ ] Configure Stripe billing settings (retry logic, dunning)

---

## Common Issues & Solutions

### Issue: "Webhook signature verification failed"
**Solution:** Ensure `STRIPE_WEBHOOK_SECRET` matches the secret from Stripe CLI or dashboard

### Issue: "Subscription not found in database after payment"
**Solution:** Check webhook is receiving events. Verify userId is in session metadata

### Issue: "User redirected but no subscription"
**Solution:** Webhook might be processing. Add retry logic or polling on success page

### Issue: "Can't cancel subscription"
**Solution:** Verify user has active subscription. Check Stripe dashboard for subscription status

---

## Additional Resources

- [Stripe Checkout Documentation](https://stripe.com/docs/payments/checkout)
- [Stripe Subscriptions Guide](https://stripe.com/docs/billing/subscriptions/overview)
- [Stripe Webhooks](https://stripe.com/docs/webhooks)
- [Stripe Test Cards](https://stripe.com/docs/testing)

---

## Summary

**Tomar complete subscription flow:**

1. **Admin** creates plans → `POST /api/v1/subscriptions`
2. **User** gets plans → `GET /api/v1/subscriptions`
3. **User** clicks subscribe → `POST /api/v1/subscriptions/checkout-session`
4. **Frontend** redirects to Stripe Checkout URL
5. **User** pays on Stripe
6. **Webhook** automatically updates database (no action needed)
7. **User** can check status → `GET /api/v1/subscriptions/my-subscription`

**Recurring payments automatically handled by Stripe + Webhook!**

---

**Implementation Status:** ✅ Complete and production-ready
