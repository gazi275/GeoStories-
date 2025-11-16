"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.webhookRouter = void 0;
const express_1 = __importDefault(require("express"));
const webhook_Service_1 = require("./webhook.Service");
const router = express_1.default.Router();
// ✅ Stripe requires raw body
router.post("/stripe-webhook", express_1.default.raw({ type: "application/json" }), webhook_Service_1.webHookService);
exports.webhookRouter = router;
