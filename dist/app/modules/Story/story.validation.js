"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StoryValidations = void 0;
const zod_1 = require("zod");
const createstorySchema = zod_1.z.object({});
const updatestorySchema = zod_1.z.object({});
exports.StoryValidations = {
    createstorySchema,
    updatestorySchema,
};
