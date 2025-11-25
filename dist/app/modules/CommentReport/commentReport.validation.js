"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentReportValidations = void 0;
const zod_1 = require("zod");
const createCommentReportSchema = zod_1.z.object({
    body: zod_1.z.object({
        commentId: zod_1.z.string({
            required_error: "Comment ID is required",
        }),
        reason: zod_1.z.string({
            required_error: "Reason is required",
        }).min(5, "Reason must be at least 5 characters"),
        notes: zod_1.z.string().optional(),
    }),
});
exports.CommentReportValidations = {
    createCommentReportSchema,
};
