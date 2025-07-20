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
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const vertexai_1 = require("@google-cloud/vertexai");
if (admin.apps.length === 0) {
    admin.initializeApp();
}
const db = admin.firestore();
/**
 * A callable function that generates content using Vertex AI.
 * It dynamically uses a fine-tuned model if one is specified in the app settings,
 * otherwise it falls back to the base Gemini model.
 */
exports.generateContent = functions.https.onCall(async (request) => {
    if (!request.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'The function must be called while authenticated.');
    }
    const prompt = request.data.prompt;
    if (!prompt || typeof prompt !== 'string') {
        throw new functions.https.HttpsError('invalid-argument', 'The function must be called with a "prompt" string argument.');
    }
    try {
        const settingsRef = db.doc('config/app_settings');
        const settingsSnap = await settingsRef.get();
        const settings = settingsSnap.data();
        if (!settings?.apiKey) {
            throw new functions.https.HttpsError('failed-precondition', 'API key is not configured in settings.');
        }
        const vertex_ai = new vertexai_1.VertexAI({ project: process.env.GCLOUD_PROJECT, location: 'us-central1' });
        const baseModel = 'gemini-1.5-flash-001';
        const tunedModelEndpoint = settings.tunedModelEndpoint;
        const modelToUse = tunedModelEndpoint || baseModel;
        console.log(`Using model: ${modelToUse}`);
        const generativeModel = vertex_ai.getGenerativeModel({ model: modelToUse });
        const result = await generativeModel.generateContent(prompt);
        const response = result.response;
        const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
            // This can happen if the model returns no candidates or a blocked response.
            throw new functions.https.HttpsError('not-found', 'The model did not return any content. The prompt may have been blocked.');
        }
        return { data: text };
    }
    catch (error) {
        console.error('Error generating content with Vertex AI:', error);
        throw new functions.https.HttpsError('internal', 'Failed to generate content.');
    }
});
//# sourceMappingURL=index.js.map