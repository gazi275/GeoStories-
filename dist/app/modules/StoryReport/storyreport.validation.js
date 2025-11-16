"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StoryReportValidations = void 0;
const zod_1 = require("zod");
const createstoryReportSchema = zod_1.z.object({});
const updatestoryReportSchema = zod_1.z.object({});
exports.StoryReportValidations = {
    createstoryReportSchema,
    updatestoryReportSchema,
};
