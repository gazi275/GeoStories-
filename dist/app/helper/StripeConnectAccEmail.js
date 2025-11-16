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
exports.StripeConnectAccEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const stripe_1 = require("../../config/stripe");
const StripeConnectAccEmail = (user) => __awaiter(void 0, void 0, void 0, function* () {
    const accountLink = yield stripe_1.stripe.accountLinks.create({
        account: user.connectAccountId,
        refresh_url: "https://success-page-xi.vercel.app/not-success",
        return_url: "https://success-page-xi.vercel.app/success",
        type: "account_onboarding",
    });
    const transporter = nodemailer_1.default.createTransport({
        service: 'gmail', // Use your email service provider
        auth: {
            user: 'mahmudhasan.hb@gmail.com', // Your email address
            pass: process.env.MAIL_PASS // Your email password
        }
    });
    const htmlContent = `
<div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif; color: #333; border: 1px solid #ddd; border-radius: 10px;">
  <h2 style="color: #007bff; text-align: center;">Complete Your Onboarding</h2>

  <p>Dear <b>${user.name}</b>,</p>

  <p>We’re excited to have you onboard! To get started, please complete your onboarding process by clicking the link below:</p>

  <div style="text-align: center; margin: 20px 0;">
    <a href=${accountLink.url} style="background-color: #007bff; color: #fff; padding: 12px 20px; border-radius: 5px; text-decoration: none; font-weight: bold;">
      Complete Onboarding
    </a>
  </div>

  <p>If the button above doesn’t work, you can also copy and paste this link into your browser:</p>
  <p style="word-break: break-all; background-color: #f4f4f4; padding: 10px; border-radius: 5px;">
    ${accountLink.url}
  </p>

  <p><b>Note:</b> This link is valid for a limited time. Please complete your onboarding as soon as possible.</p>

  <p>Thank you,</p>
  <p><b>The Support Team</b></p>

  <hr style="border: 0; height: 1px; background: #ddd; margin: 20px 0;">
  <p style="font-size: 12px; color: #777; text-align: center;">
    If you didn’t request this, please ignore this email or contact support.
  </p>
</div>
`;
    const mailOptions = {
        from: '"Connected Account" <mahmudhasan.hb@gmail.com>', // Sender address
        to: user.email, // List of receivers
        subject: 'Your OTP Code', // Subject line
        // text: `Your OTP code is ${otp}` // Plain text body
        html: htmlContent
    };
    yield transporter.sendMail(mailOptions);
});
exports.StripeConnectAccEmail = StripeConnectAccEmail;
