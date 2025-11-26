import { z } from "zod";

const createSubscriptionSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: "Name is required",
    }),
    price: z.number({
      required_error: "Price is required",
    }).positive("Price must be positive"),
    discount: z.number().min(0, "Discount cannot be negative").max(100, "Discount cannot be more than 100%").optional(),
    description: z.string({
      required_error: "Description is required",
    }),
    currency: z.string({
      required_error: "Currency is required",
    }).default("usd"),
    interval: z.enum(["day", "week", "month", "year"]).optional(),
  }),
});

const updateSubscriptionSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    price: z.number().positive("Price must be positive").optional(),
    discount: z.number().min(0, "Discount cannot be negative").max(100, "Discount cannot be more than 100%").optional(),
    description: z.string().optional(),
    currency: z.string().optional(),
    interval: z.enum(["day", "week", "month", "year"]).optional(),
    status: z.enum(["PENDING", "ACTIVE", "BLOCKED"]).optional(),
  }),
});

export const SubscriptionValidation = {
  createSubscriptionSchema,
  updateSubscriptionSchema,
};
