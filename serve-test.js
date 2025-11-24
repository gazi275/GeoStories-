/**
 * Simple HTTP Server for reCAPTCHA Testing
 * This serves the test-recaptcha.html file on http://localhost:3000
 * Run: node serve-test.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const server = http.createServer((req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    if (req.url === '/' || req.url === '/test-recaptcha.html') {
        const filePath = path.join(__dirname, 'test-recaptcha.html');
        
        fs.readFile(filePath, 'utf8', (err, data) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Error loading file');
                return;
            }
            
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(data);
        });
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }
});

server.listen(PORT, () => {
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  🚀 reCAPTCHA Test Server Running!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log(`📱 Open in browser: http://localhost:${PORT}`);
    console.log(`🔗 Direct link: http://localhost:${PORT}/test-recaptcha.html\n`);
    console.log('⚙️  Backend API: http://localhost:6016/api/v1/auth/verify-captcha\n');
    console.log('📝 Steps:');
    console.log('   1. Make sure backend is running (npm run dev)');
    console.log('   2. Open http://localhost:3000 in browser');
    console.log('   3. Complete reCAPTCHA and submit\n');
    console.log('Press Ctrl+C to stop the server\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`\n❌ Port ${PORT} is already in use!`);
        console.error('   Try stopping other servers or use a different port.\n');
    } else {
        console.error('\n❌ Server error:', err.message, '\n');
    }
    process.exit(1);
});
