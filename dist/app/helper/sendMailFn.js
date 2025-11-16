"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmailFn = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const prisma_1 = require("../../utils/prisma");
const sendEmailFn = (email, otp) => __awaiter(void 0, void 0, void 0, function* () {
    const findUser = yield prisma_1.prisma.user.findUnique({
        where: {
            email: email,
        },
    });
    const adminEmail = "mahmudhasan.hb@gmail.com";
    const companyName = "EcomGrove";
    const transporter = nodemailer_1.default.createTransport({
        service: "gmail", // Use your email service provider
        auth: {
            user: adminEmail, // Your email address
            pass: process.env.MAIL_PASS, // Your email password
        },
    });
    //   const transporter = nodemailer.createTransport({
    //   host: 'mail.privateemail.com', // your SMTP host
    //   port: 465, // or 587
    //   secure: true, // true for port 465, false for port 587
    //   auth: {
    //     user: 'your@email.com',
    //     pass: 'your_email_password', // consider using environment variables!
    //   },
    // });
    // Set up email data
    const mailOptions = {
        from: `"no-reply"<${adminEmail}>`, // Sender address
        to: email, // List of receivers
        subject: "Your OTP Code", // Subject line
        // text: `Your OTP code is ${otp}` // Plain text body
        html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 30px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); background-color: #ffffff; border: 1px solid #e0e0e0;">
  <h2 style="color: #2c3e50; margin-bottom: 10px;">🔐 One-Time Password (OTP)</h2>
  <p style="font-size: 16px; color: #555;">Hello, ${findUser === null || findUser === void 0 ? void 0 : findUser.name}</p>
  <p style="font-size: 16px; color: #555;">Your one-time password (OTP) for verification is:</p>

  <div style="text-align: center; margin: 30px 0;">
    <span style="display: inline-block; font-size: 28px; font-weight: bold; color: #2c3e50; padding: 15px 30px; border: 2px dashed #3498db; border-radius: 10px; background-color: #ecf5fc;">
      ${otp}
    </span>
  </div>

  <p style="font-size: 16px; color: #555;">Please enter this code within <strong>5 minutes</strong> to complete your verification.</p>
  <p style="font-size: 16px; color: #888; font-style: italic;">If you didn’t request this code, you can safely ignore this message.</p>

  <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">

  <p style="font-size: 16px; color: #555;">Best regards,</p>
  <p style="font-size: 16px; color: #3498db; font-weight: bold;">${companyName} Team</p>
  <p style="font-size: 14px; color: #bbb; margin-top: 40px; text-align: center;">
    This is an automated message. Please do not reply to this email.
  </p>
</div>

                `, // HTML body
    };
    // Send mail with defined transport object
    yield transporter.sendMail(mailOptions);
});
exports.sendEmailFn = sendEmailFn;
