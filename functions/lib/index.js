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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProject = exports.generateContent = exports.updateAppConfig = exports.getAppConfig = void 0;
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const https_1 = require("firebase-functions/v2/https");
const vertexai_1 = require("@google-cloud/vertexai");
const cors_1 = __importDefault(require("cors"));
// --- Constants ---
const APP_SETTINGS_PATH = 'config/app_settings';
const BASE_MODEL = 'gemini-1.5-flash-001';
const LOCATION = 'us-central1';
// --- Initialization ---
if (admin.apps.length === 0) {
    admin.initializeApp();
}
const db = admin.firestore();
// Initialize CORS middleware. { origin: true } allows requests from your Firebase Hosting domains.
const corsHandler = (0, cors_1.default)({ origin: true });
//==============================================================================
// HTTP-Triggered Functions (v1)
//==============================================================================
/**
 * An HTTP function that returns public application configurations.
 * It's wrapped in the CORS handler to allow cross-origin requests from the web app.
 */
exports.getAppConfig = functions.https.onRequest((request, response) => {
    corsHandler(request, response, async () => {
        try {
            const settingsSnap = await db.doc(APP_SETTINGS_PATH).get();
            const storedSettings = settingsSnap.data() || {};
            const config = {
                version: '1.0.0', // This could also come from settings
                ...storedSettings,
            };
            response.status(200).json(config);
        }
        catch (error) {
            console.error('Error fetching app config:', error);
            response.status(500).send('Internal Server Error');
        }
    });
});
/**
 * An HTTP function to update application configurations.
 * It's protected by CORS and an admin check.
 */
exports.updateAppConfig = functions.https.onRequest((request, response) => {
    corsHandler(request, response, async () => {
        try {
            // 1. Security: Verify the user is an authenticated admin.
            if (!request.headers.authorization || !request.headers.authorization.startsWith('Bearer ')) {
                return response.status(403).send('Unauthorized: No authentication token was provided.');
            }
            const idToken = request.headers.authorization.split('Bearer ')[1];
            const decodedToken = await admin.auth().verifyIdToken(idToken);
            if (decodedToken.admin !== true) {
                return response.status(403).send('Unauthorized: Caller is not an administrator.');
            }
            // 2. Ensure the request method is POST.
            if (request.method !== 'POST') {
                response.setHeader('Allow', 'POST');
                return response.status(405).send('Method Not Allowed');
            }
            // 3. Update the settings in Firestore.
            const newConfig = request.body;
            await db.doc(APP_SETTINGS_PATH).set(newConfig, { merge: true });
            return response.status(200).json({ success: true, message: 'Settings updated.' });
        }
        catch (error) {
            console.error('Error in updateAppConfig:', error);
            return response.status(500).send('Internal Server Error');
        }
    });
});
//==============================================================================
// Callable Functions (v2)
//==============================================================================
/**
 * A callable function that generates a project blueprint using a Google Vertex AI model.
 */
exports.generateContent = (0, https_1.onCall)(async (request) => {
    if (!request.auth) {
        throw new https_1.HttpsError('unauthenticated', 'The function must be called while authenticated.');
    }
    const prompt = request.data.prompt;
    if (!prompt || typeof prompt !== 'string') {
        throw new https_1.HttpsError('invalid-argument', 'The function must be called with a "prompt" string argument.');
    }
    try {
        const settingsRef = db.doc(APP_SETTINGS_PATH);
        const settingsSnap = await settingsRef.get();
        const modelToUse = settingsSnap.data()?.tunedModelEndpoint || BASE_MODEL;
        console.log(`Using model: ${modelToUse}`);
        const vertex_ai = new vertexai_1.VertexAI({ project: process.env.GCLOUD_PROJECT, location: LOCATION });
        const generativeModel = vertex_ai.getGenerativeModel({ model: modelToUse });
        const result = await generativeModel.generateContent(prompt);
        const response = result.response;
        const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
            console.warn('Model response was empty or blocked for prompt.');
            throw new https_1.HttpsError('not-found', 'The model did not return any content. The prompt may have been blocked by safety filters.');
        }
        // The client-side `CreateProjectFlow` expects the data to be in the shape { text: '...' }
        return { text };
    }
    catch (error) {
        console.error('Error during Vertex AI content generation:', error);
        if (error instanceof https_1.HttpsError)
            throw error;
        throw new https_1.HttpsError('internal', 'An unexpected error occurred while generating content.');
    }
});
/**
 * A callable function that creates a new project document in Firestore
 * based on a generated blueprint.
 */
exports.createProject = (0, https_1.onCall)(async (request) => {
    if (!request.auth) {
        throw new https_1.HttpsError('unauthenticated', 'The function must be called while authenticated.');
    }
    const { blueprintText, originalPrompt, workspaceId } = request.data;
    if (!blueprintText || !originalPrompt || !workspaceId) {
        throw new https_1.HttpsError('invalid-argument', 'Missing required arguments: blueprintText, originalPrompt, or workspaceId.');
    }
    const ownerUid = request.auth.uid;
    try {
        // The AI might wrap the JSON in markdown, so we clean it up.
        const cleanedJsonString = blueprintText.replace(/```json\n|```/g, '').trim();
        const blueprint = JSON.parse(cleanedJsonString);
        const newProject = {
            title: blueprint.title || 'Untitled Project',
            introduction: blueprint.introduction || '',
            learningObjectives: blueprint.learningObjectives || [],
            suggested_component_list: blueprint.suggested_component_list || [],
            originalPrompt,
            owner_uid: ownerUid,
            createdDate: admin.firestore.FieldValue.serverTimestamp(),
            updatedDate: admin.firestore.FieldValue.serverTimestamp(),
            isArchived: false,
        };
        const projectRef = await db.collection('workspaces').doc(workspaceId).collection('projects').add(newProject);
        console.log(`Project ${projectRef.id} created successfully in workspace ${workspaceId} by user ${ownerUid}.`);
        return { success: true, projectId: projectRef.id };
    }
    catch (error) {
        console.error(`Error creating project for user ${ownerUid}:`, error);
        if (error instanceof https_1.HttpsError)
            throw error;
        throw new https_1.HttpsError('internal', 'An unexpected error occurred while creating the project.');
    }
});
//# sourceMappingURL=index.js.map