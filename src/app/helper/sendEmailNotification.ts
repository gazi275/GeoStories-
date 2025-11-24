import nodemailer from "nodemailer";

/**
 * Send Email Notification
 * For user notifications (not OTP)
 */
export const sendEmailNotification = async (
  to: string,
  subject: string,
  body: string
) => {
  const adminEmail = "gaziazad270@gmail.com";
  const companyName = "EcomGrove";

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: adminEmail,
      pass: process.env.MAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"no-reply"<${adminEmail}>`,
    to,
    subject,
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: #ffffff;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            padding-bottom: 20px;
            border-bottom: 2px solid #4CAF50;
            margin-bottom: 20px;
          }
          .header h1 {
            color: #4CAF50;
            margin: 0;
            font-size: 24px;
          }
          .content {
            padding: 20px 0;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            text-align: center;
            font-size: 12px;
            color: #666;
          }
          .notification-box {
            background-color: #f9f9f9;
            border-left: 4px solid #4CAF50;
            padding: 15px;
            margin: 15px 0;
            border-radius: 4px;
          }
          .button {
            display: inline-block;
            padding: 12px 30px;
            background-color: #4CAF50;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            margin-top: 15px;
          }
          .button:hover {
            background-color: #45a049;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📬 ${subject}</h1>
          </div>
          <div class="content">
            <div class="notification-box">
              ${body}
            </div>
          </div>
          <div class="footer">
            <p>You received this email because you have email notifications enabled.</p>
            <p>To manage your notification preferences, please visit your account settings.</p>
            <p>&copy; ${new Date().getFullYear()} ${companyName}. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Email notification sent:", info.messageId);
    return info;
  } catch (error: any) {
    console.error("❌ Failed to send email notification:", error.message);
    throw new Error(`Email notification failed: ${error.message}`);
  }
};
