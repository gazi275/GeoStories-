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
exports.emailWorker = void 0;
const bullmq_1 = require("bullmq");
const nodemailer_1 = __importDefault(require("nodemailer"));
const config_1 = __importDefault(require("../../../config"));
const logger_1 = __importDefault(require("../../logger"));
const connection = {
    host: config_1.default.REDIS_HOST,
    port: config_1.default.REDIS_PORT,
    password: config_1.default.REDIS_PASSWORD,
};
// Create email transporter
const transporter = nodemailer_1.default.createTransport({
    host: config_1.default.SMTP_HOST,
    port: config_1.default.SMTP_PORT,
    secure: false,
    auth: {
        user: config_1.default.SMTP_USER,
        pass: config_1.default.SMTP_PASS,
    },
});
// Email Worker
exports.emailWorker = new bullmq_1.Worker("email", (job) => __awaiter(void 0, void 0, void 0, function* () {
    const { to, subject, html, from } = job.data;
    logger_1.default.info(`Processing email job ${job.id} for ${to}`);
    try {
        const info = yield transporter.sendMail({
            from: from || config_1.default.SMTP_FROM_EMAIL,
            to,
            subject,
            html,
        });
        logger_1.default.info(`Email sent successfully: ${info.messageId}`);
        return { success: true, messageId: info.messageId };
    }
    catch (error) {
        logger_1.default.error(`Failed to send email:`, error);
        throw error; // Will trigger retry
    }
}), {
    connection,
    concurrency: 5, // Process 5 emails at a time
});
// Email Worker Events
exports.emailWorker.on("completed", (job) => {
    logger_1.default.info(`✅ Email job ${job.id} completed`);
});
exports.emailWorker.on("failed", (job, err) => {
    logger_1.default.error(`❌ Email job ${job === null || job === void 0 ? void 0 : job.id} failed:`, err.message);
});
exports.emailWorker.on("error", (err) => {
    logger_1.default.error("Email worker error:", err);
});
exports.default = exports.emailWorker;
