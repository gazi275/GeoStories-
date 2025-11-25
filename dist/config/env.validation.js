"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateEnv = void 0;
const zod_1 = require("zod");
const envSchema = zod_1.z.object({
    // Server
    NODE_ENV: zod_1.z.enum(["development", "production", "test"]).default("development"),
    PORT: zod_1.z.string().default("5000"),
    CLIENT_NAME: zod_1.z.string().optional(),
    // Database
    DATABASE_URL: zod_1.z.string().min(1, "DATABASE_URL is required"),
    // Authentication
    TOKEN_SECRET: zod_1.z.string().min(32, "TOKEN_SECRET must be at least 32 characters"),
    ADMIN_PASS: zod_1.z.string().min(8, "ADMIN_PASS must be at least 8 characters"),
    // DigitalOcean Spaces / S3
    DO_SPACE_ENDPOINT: zod_1.z.string().optional(),
    DO_SPACE_ACCESS_KEY: zod_1.z.string().optional(),
    DO_SPACE_SECRET_KEY: zod_1.z.string().optional(),
    DO_SPACE_BUCKET: zod_1.z.string().optional(),
    // Stripe
    STRIPE_SECRET_KEY: zod_1.z.string().optional(),
    STRIPE_WEBHOOK_SECRET: zod_1.z.string().optional(),
    // Firebase (Optional)
    FIREBASE_PROJECT_ID: zod_1.z.string().optional(),
    FIREBASE_PRIVATE_KEY: zod_1.z.string().optional(),
    FIREBASE_CLIENT_EMAIL: zod_1.z.string().optional(),
    // Email (Nodemailer)
    SMTP_HOST: zod_1.z.string().optional(),
    SMTP_PORT: zod_1.z.string().optional(),
    SMTP_USER: zod_1.z.string().optional(),
    SMTP_PASS: zod_1.z.string().optional(),
    SMTP_FROM_EMAIL: zod_1.z.string().optional(),
    // Twilio (SMS)
    TWILIO_ACCOUNT_SID: zod_1.z.string().optional(),
    TWILIO_AUTH_TOKEN: zod_1.z.string().optional(),
    TWILIO_PHONE_NUMBER: zod_1.z.string().optional(),
    // ReCAPTCHA
    RECAPTCHA_SITE_KEY: zod_1.z.string().optional(),
    RECAPTCHA_SECRET_KEY: zod_1.z.string().optional(),
    // Redis
    REDIS_HOST: zod_1.z.string().default("localhost"),
    REDIS_PORT: zod_1.z.string().default("6379"),
    REDIS_PASSWORD: zod_1.z.string().optional(),
});
const validateEnv = () => {
    try {
        const env = envSchema.parse(process.env);
        console.log("✅ Environment variables validated successfully");
        return env;
    }
    catch (error) {
        if (error instanceof zod_1.z.ZodError) {
            console.error("❌ Environment variable validation failed:");
            error.errors.forEach((err) => {
                console.error(`  - ${err.path.join(".")}: ${err.message}`);
            });
        }
        process.exit(1);
    }
};
exports.validateEnv = validateEnv;
