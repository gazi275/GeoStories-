"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.backupDatabase = backupDatabase;
const child_process_1 = require("child_process");
const path = __importStar(require("path"));
const util_1 = require("util");
const config_1 = __importDefault(require("../../../config"));
const logger_1 = __importDefault(require("../../logger"));
const execAsync = (0, util_1.promisify)(child_process_1.exec);
/**
 * Backup database using mongodump
 * Note: Requires mongodump to be installed on the system
 */
function backupDatabase() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const backupDir = path.join(process.cwd(), "backups");
            const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
            const backupPath = path.join(backupDir, `backup-${timestamp}`);
            // Parse MongoDB connection string
            const dbUrl = config_1.default.DATABASE_URL;
            // Create backup directory if it doesn't exist
            yield execAsync(`mkdir -p ${backupDir}`);
            // Perform backup (mongodump command)
            // Note: This is a simple implementation. For production, consider using MongoDB Atlas automated backups
            logger_1.default.info(`Starting database backup to ${backupPath}`);
            // For MongoDB Atlas or cloud databases, you might want to use their backup APIs instead
            // await execAsync(`mongodump --uri="${dbUrl}" --out="${backupPath}"`);
            logger_1.default.warn("Database backup skipped - Please configure automated backups through MongoDB Atlas or your cloud provider");
            // Alternative: You can implement custom backup logic here
            // For example: Export critical collections as JSON
        }
        catch (error) {
            logger_1.default.error("Error backing up database:", error);
            throw error;
        }
    });
}
