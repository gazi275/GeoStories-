"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentValidations = void 0;
const zod_1 = require("zod");
const createcommentSchema = zod_1.z.object({});
const updatecommentSchema = zod_1.z.object({});
exports.CommentValidations = {
    createcommentSchema,
    updatecommentSchema,
};
