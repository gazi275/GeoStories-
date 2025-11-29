# Quick Reference: Subscription Payment APIs

## 🎯 **Kon API Kon Somoy Call Korte Hobe**

### 📋 **Admin Setup (Ekbar Korte Hobe)**

```
POST /api/v1/subscriptions
→ Subscription plan create kora
→ Response: plan ID save koro
```

---

### 👤 **User Journey (Payment Flow)**

#### **Step 1: Plans Dekho**
```
GET /api/v1/subscriptions
→ Sob plan list niye aso
→ User ke dekhan
```

#### **Step 2: Payment Start Koro** ⭐ **MOST IMPORTANT**
```
POST /api/v1/subscriptions/checkout-session
Body: {
  subscriptionPlanId: "plan_id",
  successUrl: "https://yoursite.com/success?session_id={CHECKOUT_SESSION_ID}",
  cancelUrl: "https://yoursite.com/cancel"
}
→ Response: { url: "stripe_checkout_url" }
→ Frontend: window.location.href = url (redirect koro)
```

#### **Step 3: Stripe Page**
```
USER → Stripe checkout page e payment kore
       ↓
AUTOMATIC - Tomar kono API call lagbe na
       ↓
Stripe automatically subscription create kore
       ↓
Webhook automatically database update kore
       ↓
User success page e ase
```

#### **Step 4: Status Check Koro**
```
GET /api/v1/subscriptions/my-subscription
→ User er subscription active ki na check koro
→ Response theke subscription details pabe
```

---

### 🔄 **Recurring Payment (Automatic)**

```
Stripe automatically every month/year payment nibe
         ↓
Webhook automatically database update korbe
         ↓
Tomar kono action lagbe na! ✅
```

---

### ❌ **Cancel Subscription**

```
POST /api/v1/subscriptions/cancel
Body: { cancelAtPeriodEnd: true }
→ Subscription cancel hobe
```

---

### 🔄 **Plan Change Koro**

```
POST /api/v1/subscriptions/change-plan
Body: { newSubscriptionPlanId: "new_plan_id" }
→ Plan instantly change hobe
```

---

## 📊 **API Call Sequence Diagram**

```
ADMIN:
  1. POST /subscriptions → Create plans

USER (First Time):
  1. GET /subscriptions → See available plans
  2. POST /checkout-session → Get Stripe URL
  3. → Redirect to Stripe
  4. [User pays on Stripe]
  5. → Stripe redirects back
  6. GET /my-subscription → Verify active

AUTOMATIC (No Code):
  - Webhook updates DB when payment completes
  - Webhook updates DB on monthly renewals
  - Webhook updates DB on cancellation

USER (Check Status):
  - GET /my-subscription → Anytime check kora jabe

USER (Cancel):
  - POST /cancel → Cancel subscription
```

---

## 🔑 **Key Points**

✅ **Payment frontend theke na** - Stripe checkout page diye hobe
✅ **Checkout session create** korle Stripe URL pabe
✅ **Redirect** koro user ke Stripe page e
✅ **Webhook automatic** sob kichu handle korbe
✅ **Recurring payment automatic** - kono code lagbe na

---

## 💻 **Frontend Code Example**

```javascript
// 1. Plan select korar por
async function subscribe(planId) {
  // Checkout session create koro
  const res = await fetch('/api/v1/subscriptions/checkout-session', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      subscriptionPlanId: planId,
      successUrl: window.location.origin + '/success?session_id={CHECKOUT_SESSION_ID}',
      cancelUrl: window.location.origin + '/cancel'
    })
  });
  
  const data = await res.json();
  
  // Stripe checkout page e redirect koro
  window.location.href = data.data.url;
}

// 2. Success page e (payment er por)
async function checkSubscription() {
  const res = await fetch('/api/v1/subscriptions/my-subscription', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  const data = await res.json();
  
  if (data.data?.subscriptionStatus === 'ACTIVE') {
    // ✅ Subscription active!
    showPremiumFeatures();
  }
}
```

---

## 🧪 **Test Card (Development)**

```
Card: 4242 4242 4242 4242
Expiry: Any future date
CVC: Any 3 digits
```

---

## 📝 **Full Documentation**

Details documentation: `docs/STRIPE_SUBSCRIPTION_FLOW.md`

---

## ✅ **Summary**

**Matro 2 ta API call lagbe user er jonno:**

1. `POST /checkout-session` → Stripe URL pao
2. `GET /my-subscription` → Status check koro

**Baki sob automatic!** 🎉
