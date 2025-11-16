"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FollowerValidations = exports.followUserSchema = void 0;
const zod_1 = require("zod");
exports.followUserSchema = zod_1.z.object({
    body: zod_1.z.object({
        userId: zod_1.z.string({
            required_error: "User ID is required",
        }),
    }),
});
exports.FollowerValidations = {
    followUserSchema: exports.followUserSchema,
};
