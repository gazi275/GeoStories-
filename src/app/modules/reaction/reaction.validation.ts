import { z } from "zod";
import { ReactionType } from "@prisma/client";

const storyReactionSchema = z.object({
  body: z.object({
    storyId: z.string({ required_error: "Story ID is required" }),
    type: z.nativeEnum(ReactionType, { required_error: "Reaction type is required" }),
  }),
});

const removeStoryReactionSchema = z.object({
  body: z.object({
    storyId: z.string({ required_error: "Story ID is required" }),
  }),
});

const toggleCommentReactionSchema = z.object({
  body: z
    .object({
      commentId: z.string().optional(),
      replyId: z.string().optional(),
    })
    .refine(
      (data) => (data.commentId && !data.replyId) || (!data.commentId && data.replyId),
      {
        message: "Either commentId or replyId must be provided, but not both",
      }
    ),
});

export const ReactionValidations = {
  storyReactionSchema,
  removeStoryReactionSchema,
  toggleCommentReactionSchema,
};
