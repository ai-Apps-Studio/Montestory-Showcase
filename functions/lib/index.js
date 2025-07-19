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
exports.askSparkySimple = void 0;
const https_1 = require("firebase-functions/v2/https");
const logger = __importStar(require("firebase-functions/logger"));
const vertexai_1 = require("@google-cloud/vertexai");
// Initialize Vertex AI. The SDK will automatically use the project ID
// and location from the function's running environment.
const vertexAI = new vertexai_1.VertexAI({
    project: process.env.GCLOUD_PROJECT,
    location: "us-central1",
});
// A standard, available model name.
const model = "gemini-1.5-flash-001";
const generativeModel = vertexAI.getGenerativeModel({
    model: model,
    generationConfig: {
        maxOutputTokens: 2048,
        temperature: 0.9,
        topP: 1,
    },
});
exports.askSparkySimple = (0, https_1.onCall)(async (request) => {
    // 1. Authentication and authorization
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "The function must be called while authenticated.");
    }
    // 2. Input validation
    const prompt = request.data.prompt;
    const projectContext = request.data.projectContext;
    if (!prompt || typeof prompt !== "string") {
        throw new https_1.HttpsError("invalid-argument", "The 'prompt' argument is required and must be a string.");
    }
    // 3. Build the final prompt with context
    let finalPrompt = prompt;
    if (projectContext && projectContext.title) {
        finalPrompt = `Project: ${projectContext.title}\nDescription: ${projectContext.description || 'N/A'}\n\nUser Request: ${prompt}`;
    }
    // 4. Call the Gemini API
    try {
        const result = await generativeModel.generateContent(finalPrompt);
        const response = result.response;
        if (!response.candidates?.[0]?.content?.parts?.[0]?.text) {
            logger.error("The Gemini API response is invalid or empty.", { response });
            throw new https_1.HttpsError("internal", "The AI model did not provide a valid response.");
        }
        const tokenCount = response.usageMetadata?.totalTokenCount || 0;
        const responseText = response.candidates[0].content.parts[0].text;
        logger.info(`Response successfully generated for user ${request.auth.uid}. Tokens used: ${tokenCount}`);
        return { text: responseText, tokenCount: tokenCount };
    }
    catch (error) {
        logger.error("Error calling the Gemini API:", error);
        throw new https_1.HttpsError("internal", "An error occurred while communicating with the AI model.");
    }
});
//# sourceMappingURL=index.js.map