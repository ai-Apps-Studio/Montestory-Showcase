"use strict";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateContent = exports.dailyDataCollector = exports.seedGoldenExamples = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const admin_1 = require("./admin");
Object.defineProperty(exports, "seedGoldenExamples", { enumerable: true, get: function () { return admin_1.seedGoldenExamples; } });
Object.defineProperty(exports, "dailyDataCollector", { enumerable: true, get: function () { return admin_1.dailyDataCollector; } });
admin.initializeApp();
/**
 * A secure, authenticated HTTPS endpoint to generate content using the Gemini API.
 */
exports.generateContent = functions.https.onCall(async (request) => {
    // 1. Authentication Check
    if (!request.auth) {
        throw new functions.https.HttpsError("unauthenticated", "The function must be called while authenticated.");
    }
    // 2. Safely get the API key inside the function
    const geminiApiKey = functions.config().vertexai?.api_key;
    if (!geminiApiKey) {
        console.error("FATAL: Vertex AI API key is not configured. Run 'firebase functions:config:set vertexai.api_key=\"YOUR_API_KEY\"'");
        throw new functions.https.HttpsError("internal", "The server is missing a required configuration.");
    }
    const prompt = request.data.prompt;
    if (!prompt || typeof prompt !== "string" || prompt.length === 0) {
        throw new functions.https.HttpsError("invalid-argument", "The function must be called with a valid 'prompt' argument.");
    }
    // 3. Call the Gemini API
    console.log(`User ${request.auth.uid} requested content for prompt: "${prompt}"`);
    console.log(`Using API Key: ${geminiApiKey ? "Loaded" : "Not Found"}`);
    // For now, return a mock response.
    return {
        data: [
            { id: "1", imageUrl: "https://via.placeholder.com/150", userLabel: "Generated Image 1" },
            { id: "2", imageUrl: "https://via.placeholder.com/150", userLabel: "Generated Image 2" },
        ],
    };
});
//# sourceMappingURL=index.js.map