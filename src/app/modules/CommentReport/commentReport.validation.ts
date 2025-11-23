import { z } from "zod";

const createCommentReportSchema = z.object({
  body: z.object({
    commentId: z.string({
      required_error: "Comment ID is required",
    }),
    reason: z.string({
      required_error: "Reason is required",
    }).min(5, "Reason must be at least 5 characters"),
    notes: z.string().optional(),
  }),
});

export const CommentReportValidations = {
  createCommentReportSchema,
};
