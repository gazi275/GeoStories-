import { z } from "zod";

export const followUserSchema = z.object({
  body: z.object({
    userId: z.string({
      required_error: "User ID is required",
    }),
  }),
});

export const FollowerValidations = {
  followUserSchema,
};
