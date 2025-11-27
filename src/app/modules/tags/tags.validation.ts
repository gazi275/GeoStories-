import { z } from "zod";

const createTagSchema = z.object({
  body: z.object({
    name: z.string({ required_error: "Tag name is required" })
      .min(1, "Tag name cannot be empty")
      .trim(),
  }),
});

const updateTagSchema = z.object({
  body: z.object({
    name: z.string({ required_error: "Tag name is required" })
      .min(1, "Tag name cannot be empty")
      .trim(),
  }),
});

export const TagValidations = {
  createTagSchema,
  updateTagSchema,
};
