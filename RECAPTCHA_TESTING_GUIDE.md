# reCAPTCHA v2 Testing Guide

## 📋 Overview
This guide shows how to test the reCAPTCHA v2 verification endpoint in your application.

---

## 🌐 Method 1: Frontend Testing (Recommended)

### Step 1: Open the Test File
1. Navigate to project root: `C:\Smt\jayJulianpayne\`
2. Open `test-recaptcha.html` in your browser
   - Double-click the file, or
   - Right-click → Open with → Your browser

### Step 2: Test the Form
1. Fill in the Name and Email fields
2. Check the "I'm not a robot" checkbox
3. Click "Submit & Verify"
4. You should see a success message with verification details

### Configuration Used:
- **Site Key:** `6LeXaxYsAAAAAHB0lwjGXb0MKIcF1i4NN4i0qf7E`
- **Secret Key:** `6LeXaxYsAAAAAMsLTVq5slSz6y8CfhuFeeh5V51z`
- **API Endpoint:** `http://localhost:6016/api/v1/auth/verify-captcha`

---

## 🔧 Method 2: Postman Testing

⚠️ **Important:** You cannot test reCAPTCHA directly from Postman without a valid token. You need to get the token from a browser first.

### Option A: Get Token from Browser (Manual)

1. **Open Browser Console:**
   - Open `test-recaptcha.html` in browser
   - Press `F12` to open Developer Tools
   - Go to Console tab

2. **Get reCAPTCHA Token:**
   - Complete the reCAPTCHA on the page
   - In console, type: `grecaptcha.getResponse()`
   - Copy the long token string that appears

3. **Test in Postman:**
   ```
   POST http://localhost:6016/api/v1/auth/verify-captcha
   
   Headers:
   Content-Type: application/json
   
   Body (raw JSON):
   {
     "token": "PASTE_YOUR_TOKEN_HERE"
   }
   ```

### Option B: Automated Testing with Test Token

For **testing/development only**, you can use Google's test keys:

1. **Update .env file temporarily:**
   ```env
   RECAPTCHA_SITE_KEY="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"
   RECAPTCHA_SECRET_KEY="6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe"
   ```

2. **Use test token in Postman:**
   ```json
   {
     "token": "any_string_will_pass"
   }
   ```
   ⚠️ This will always return success in test mode!

3. **Remember to restore real keys after testing!**

---

## 📝 Expected Responses

### ✅ Success Response
```json
{
  "success": true,
  "message": "reCAPTCHA verified successfully",
  "data": {
    "success": true,
    "message": "reCAPTCHA verified successfully",
    "data": {
      "verified": true,
      "challenge_ts": "2025-11-24T10:30:00Z",
      "hostname": "localhost"
    }
  },
  "statusCode": 200
}
```

### ❌ Error Response (Invalid Token)
```json
{
  "success": false,
  "message": "reCAPTCHA verification failed: invalid-input-response",
  "statusCode": 400
}
```

### ❌ Error Response (Missing Token)
```json
{
  "success": false,
  "message": "reCAPTCHA token is required",
  "statusCode": 400
}
```

---

## 🔄 Integration in Your App

### Frontend Example (React/Next.js):

```javascript
import { useEffect } from 'react';

export default function SignupForm() {
  useEffect(() => {
    // Load reCAPTCHA script
    const script = document.createElement('script');
    script.src = 'https://www.google.com/recaptcha/api.js';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Get reCAPTCHA token
    const token = grecaptcha.getResponse();
    
    if (!token) {
      alert('Please complete reCAPTCHA');
      return;
    }

    try {
      // Verify with backend
      const response = await fetch('http://localhost:6016/api/v1/auth/verify-captcha', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });

      const data = await response.json();

      if (data.success) {
        console.log('✅ reCAPTCHA verified!');
        // Proceed with form submission
      } else {
        alert('❌ reCAPTCHA verification failed');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Your form fields */}
      
      {/* reCAPTCHA */}
      <div 
        className="g-recaptcha" 
        data-sitekey="6LeXaxYsAAAAAHB0lwjGXb0MKIcF1i4NN4i0qf7E"
      ></div>
      
      <button type="submit">Submit</button>
    </form>
  );
}
```

### Vanilla JavaScript Example:

```html
<!DOCTYPE html>
<html>
<head>
    <script src="https://www.google.com/recaptcha/api.js"></script>
</head>
<body>
    <form id="myForm">
        <input type="email" name="email" required>
        
        <!-- reCAPTCHA widget -->
        <div class="g-recaptcha" 
             data-sitekey="6LeXaxYsAAAAAHB0lwjGXb0MKIcF1i4NN4i0qf7E">
        </div>
        
        <button type="submit">Submit</button>
    </form>

    <script>
        document.getElementById('myForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const token = grecaptcha.getResponse();
            
            if (!token) {
                alert('Please verify reCAPTCHA');
                return;
            }

            const response = await fetch('http://localhost:6016/api/v1/auth/verify-captcha', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token })
            });

            const result = await response.json();
            console.log(result);
        });
    </script>
</body>
</html>
```

---

## 🐛 Troubleshooting

### Issue: "reCAPTCHA verification failed"
- **Solution:** Make sure you completed the reCAPTCHA checkbox
- Token expires after 2 minutes - get a fresh one

### Issue: "RECAPTCHA_SECRET_KEY not configured"
- **Solution:** Check your `.env` file has `RECAPTCHA_SECRET_KEY`

### Issue: CORS error in browser
- **Solution:** Make sure CORS is enabled in your backend for localhost

### Issue: Token always fails
- **Solution:** 
  - Check you're using the correct secret key
  - Verify the token is from the same site key
  - Token can only be used once

---

## 📚 Additional Resources

- [Google reCAPTCHA Admin Console](https://www.google.com/recaptcha/admin)
- [reCAPTCHA v2 Documentation](https://developers.google.com/recaptcha/docs/display)
- Your Site Key: `6LeXaxYsAAAAAHB0lwjGXb0MKIcF1i4NN4i0qf7E`

---

## ⚡ Quick Test Commands

### Start Backend:
```bash
npm run dev
```

### Open Test Page:
1. Navigate to: `C:\Smt\jayJulianpayne\test-recaptcha.html`
2. Open in browser
3. Complete reCAPTCHA and submit

### Verify in Postman (after getting token from browser):
```
POST http://localhost:6016/api/v1/auth/verify-captcha
Content-Type: application/json

{
  "token": "YOUR_TOKEN_FROM_BROWSER"
}
```
