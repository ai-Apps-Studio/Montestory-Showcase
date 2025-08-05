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
exports.generateContent = void 0;
const admin = __importStar(require("firebase-admin"));
const https_1 = require("firebase-functions/v2/https");
const vertexai_1 = require("@google-cloud/vertexai");
// --- Constants ---
const APP_SETTINGS_PATH = 'config/app_settings';
const BASE_MODEL = 'gemini-1.5-flash-001';
const LOCATION = 'us-central1';
// --- Initialization ---
// Initialize Firebase Admin SDK only once
if (admin.apps.length === 0) {
    admin.initializeApp();
}
const db = admin.firestore();
/**
 * A callable function that generates content using a Google Vertex AI model.
 *
 * This function is designed to be secure and configurable:
 * - It requires the user to be authenticated.
 * - It validates that a 'prompt' string is provided.
 * - It dynamically checks for a fine-tuned model endpoint specified in the
 *   app's settings in Firestore. If a tuned model is found, it's used;
 *   otherwise, it gracefully falls back to a base Gemini model.
 * - It handles potential content blocking from the AI model and returns a
 *   clear error to the client.
 */
exports.generateContent = (0, https_1.onCall)(async (request) => {
    // 1. Authentication and Input Validation
    if (!request.auth) {
        throw new https_1.HttpsError('unauthenticated', 'The function must be called while authenticated.');
    }
    const prompt = request.data.prompt;
    if (!prompt || typeof prompt !== 'string') {
        throw new https_1.HttpsError('invalid-argument', 'The function must be called with a "prompt" string argument.');
    }
    try {
        // 2. Determine which AI model to use (tuned or base)
        const settingsRef = db.doc(APP_SETTINGS_PATH);
        const settingsSnap = await settingsRef.get();
        const settings = settingsSnap.data();
        const tunedModelEndpoint = settings?.tunedModelEndpoint;
        const modelToUse = tunedModelEndpoint || BASE_MODEL;
        console.log(`Using model: ${modelToUse}`);
        // 3. Initialize Vertex AI and generate content
        const vertex_ai = new vertexai_1.VertexAI({ project: process.env.GCLOUD_PROJECT, location: LOCATION });
        const generativeModel = vertex_ai.getGenerativeModel({ model: modelToUse });
        const result = await generativeModel.generateContent(prompt);
        const response = result.response;
        const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
        // 4. Handle cases where the model returns no content (e.g., safety filters)
        if (!text) {
            console.warn('Model response was empty or blocked for prompt.');
            throw new https_1.HttpsError('not-found', 'The model did not return any content. The prompt may have been blocked by safety filters.');
        }
        return { data: text };
    }
    catch (error) {
        console.error('Error during Vertex AI content generation:', error);
        // Re-throw specific HttpsError to the client
        if (error instanceof https_1.HttpsError) {
            throw error;
        }
        // Throw a generic internal error for all other exceptions
        throw new https_1.HttpsError('internal', 'An unexpected error occurred while generating content.');
    }
});
//# sourceMappingURL=index.js.map