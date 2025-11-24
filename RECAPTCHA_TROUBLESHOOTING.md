# ⚠️ reCAPTCHA "Localhost not in supported domains" Fix

## 🔍 Problem
You're seeing: **"Localhost is not in the list of supported domains for this site key"**

## ✅ Solution Steps

### Step 1: Verify Google Console Settings
Based on your screenshot, you have:
- ✅ Domain: `localhost` (already added)
- ✅ reCAPTCHA type: v2 Tickbox
- ✅ Owner: gaziazad270@gmail.com

**But you need to CHECK this setting:**
- ☑️ **"Verify the origin of reCAPTCHA solutions"** - This should be CHECKED/ENABLED

### Step 2: Use HTTP Server (Not File://)
❌ **DON'T** open `test-recaptcha.html` directly (file:// protocol won't work)

✅ **DO** use HTTP server:

**Option A: Use the provided server (EASIEST)**
```bash
# Terminal 1: Start backend
npm run dev

# Terminal 2: Start test server
node serve-test.js
```

Then open: **http://localhost:3000**

**Option B: Use Live Server (VS Code)**
1. Install "Live Server" extension in VS Code
2. Right-click `test-recaptcha.html`
3. Select "Open with Live Server"
4. It will open at http://127.0.0.1:5500 or similar

### Step 3: Add All Possible Localhost Variants

Go to Google reCAPTCHA Console and add ALL these domains:

```
localhost
127.0.0.1
localhost:3000
localhost:5173
localhost:6016
```

**How to add:**
1. Go to: https://www.google.com/recaptcha/admin
2. Click your site
3. Under "Domains" section
4. Click "+ Add a domain"
5. Add each domain above (one by one)
6. Save

### Step 4: Clear Browser Cache

After updating domains:
1. Clear browser cache (Ctrl+Shift+Delete)
2. Or use Incognito/Private mode
3. Wait 2-3 minutes for Google to propagate changes

### Step 5: Test Again

```bash
# Terminal 1: Backend
cd C:\Smt\jayJulianpayne
npm run dev

# Terminal 2: Test Server  
node serve-test.js

# Browser: Open
http://localhost:3000
```

---

## 🔧 Alternative: Use Test Keys (Development Only)

If you just want to test quickly, temporarily use Google's test keys:

**Update your `.env` file:**
```env
# TEST KEYS - Always pass verification
RECAPTCHA_SITE_KEY="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"
RECAPTCHA_SECRET_KEY="6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe"
```

**Update `test-recaptcha.html`:**
Change line with `data-sitekey` to:
```html
<div class="g-recaptcha" 
     data-sitekey="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI">
</div>
```

⚠️ **Remember:** These test keys will work on ANY domain but ALWAYS return success. Switch back to real keys for production!

---

## 🐛 Still Not Working?

### Check 1: Backend is Running
```bash
curl http://localhost:6016
# Should return: {"success":true,"title":"Base-backend API",...}
```

### Check 2: CORS is Enabled
Your backend already has CORS for localhost:3000 ✅

### Check 3: Network Tab
1. Open DevTools (F12)
2. Go to Network tab
3. Submit form
4. Check for:
   - Request to `/api/v1/auth/verify-captcha`
   - Response status code
   - Response body

### Check 4: Console Errors
1. Open DevTools Console (F12)
2. Look for any JavaScript errors
3. Check if `grecaptcha` is defined:
   ```javascript
   console.log(typeof grecaptcha); // should be "object"
   ```

---

## 📝 Complete Testing Workflow

```bash
# 1. Start Backend
npm run dev
# ✅ Should see: Server running on port 6016

# 2. Start Test Server (New Terminal)
node serve-test.js
# ✅ Should see: reCAPTCHA Test Server Running on port 3000

# 3. Open Browser
# URL: http://localhost:3000

# 4. Test
# - Fill form
# - Check "I'm not a robot"
# - Click Submit & Verify
# ✅ Should see green success message
```

---

## 🔑 Your Current Configuration

```
Site Key: 6LeXaxYsAAAAAHB0lwjGXb0MKIcF1i4NN4i0qf7E
Secret Key: 6LeXaxYsAAAAAMsLTVq5slSz6y8CfhuFeeh5V51z
Domain: localhost (already added ✅)
```

---

## 🎯 Quick Fix Checklist

- [ ] Added `localhost` to Google Console domains
- [ ] Enabled "Verify the origin of reCAPTCHA solutions"
- [ ] Using HTTP server (not file://)
- [ ] Backend running on port 6016
- [ ] Test server running on port 3000
- [ ] Opened http://localhost:3000 (not file://)
- [ ] Waited 2-3 minutes after domain changes
- [ ] Cleared browser cache

---

**Need More Help?**
Run: `node test-recaptcha-helper.js` for quick reference
