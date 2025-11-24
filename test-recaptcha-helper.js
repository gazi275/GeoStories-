/**
 * reCAPTCHA Token Generator for Postman Testing
 * 
 * This script helps you get a valid reCAPTCHA token to test in Postman.
 * 
 * STEPS:
 * 1. Open test-recaptcha.html in browser
 * 2. Complete the reCAPTCHA
 * 3. Open browser console (F12)
 * 4. Run: grecaptcha.getResponse()
 * 5. Copy the token
 * 6. Use in Postman
 */

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('  reCAPTCHA v2 Testing Helper');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

console.log('📝 Your reCAPTCHA Configuration:');
console.log('   Site Key: 6LeXaxYsAAAAAHB0lwjGXb0MKIcF1i4NN4i0qf7E');
console.log('   Secret Key: 6LeXaxYsAAAAAMsLTVq5slSz6y8CfhuFeeh5V51z\n');

console.log('🌐 Frontend Testing:');
console.log('   1. Open: test-recaptcha.html in browser');
console.log('   2. Fill form and complete reCAPTCHA');
console.log('   3. Click Submit & Verify\n');

console.log('🔧 Postman Testing:');
console.log('   METHOD: POST');
console.log('   URL: http://localhost:6016/api/v1/auth/verify-captcha');
console.log('   Headers:');
console.log('     Content-Type: application/json');
console.log('   Body (raw JSON):');
console.log('   {');
console.log('     "token": "PASTE_TOKEN_HERE"');
console.log('   }\n');

console.log('🔑 How to Get Token for Postman:');
console.log('   1. Open test-recaptcha.html');
console.log('   2. Press F12 (Developer Tools)');
console.log('   3. Go to Console tab');
console.log('   4. Complete reCAPTCHA checkbox');
console.log('   5. Type: grecaptcha.getResponse()');
console.log('   6. Copy the long token string');
console.log('   7. Paste in Postman request body\n');

console.log('⚠️  Important Notes:');
console.log('   - Token expires in 2 minutes');
console.log('   - Token can only be used once');
console.log('   - Get fresh token for each test\n');

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

// Test configuration
const testConfig = {
    endpoint: 'http://localhost:6016/api/v1/auth/verify-captcha',
    siteKey: '6LeXaxYsAAAAAHB0lwjGXb0MKIcF1i4NN4i0qf7E',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    bodyTemplate: {
        token: 'YOUR_TOKEN_HERE'
    }
};

console.log('📋 Postman Collection JSON:');
console.log(JSON.stringify({
    info: {
        name: 'reCAPTCHA Verification',
        description: 'Test reCAPTCHA v2 verification endpoint'
    },
    item: [
        {
            name: 'Verify reCAPTCHA',
            request: {
                method: testConfig.method,
                header: [
                    {
                        key: 'Content-Type',
                        value: 'application/json'
                    }
                ],
                body: {
                    mode: 'raw',
                    raw: JSON.stringify(testConfig.bodyTemplate, null, 2)
                },
                url: {
                    raw: testConfig.endpoint,
                    protocol: 'http',
                    host: ['localhost'],
                    port: '6016',
                    path: ['api', 'v1', 'auth', 'verify-captcha']
                }
            }
        }
    ]
}, null, 2));

console.log('\n✅ Ready to test! Follow the steps above.\n');
