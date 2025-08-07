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
exports.createProject = exports.generateContent = exports.updateAppConfig = exports.getAppConfig = void 0;
const admin = __importStar(require("firebase-admin"));
const https_1 = require("firebase-functions/v2/https");
const vertexai_1 = require("@google-cloud/vertexai");
// --- Constants ---
const APP_SETTINGS_PATH = 'config/app_settings';
const BASE_MODEL = 'gemini-1.5-flash-001';
const LOCATION = 'us-central1';
// --- Initialization ---
if (admin.apps.length === 0) {
    admin.initializeApp();
}
const db = admin.firestore();
//==============================================================================
// Callable Functions (v2)
//==============================================================================
/**
 * A callable function that returns public application configurations.
 * Firebase handles CORS and authentication state automatically.
 */
exports.getAppConfig = (0, https_1.onCall)(async (request) => {
    // Callable functions automatically verify authentication.
    if (!request.auth) {
        throw new https_1.HttpsError('unauthenticated', 'The function must be called while authenticated.');
    }
    try {
        const settingsSnap = await db.doc(APP_SETTINGS_PATH).get();
        const storedSettings = settingsSnap.data() || {};
        return {
            version: '1.0.0',
            ...storedSettings,
        };
    }
    catch (error) {
        console.error('Error fetching app config:', error);
        throw new https_1.HttpsError('internal', 'Failed to fetch application configuration.');
    }
});
/**
 * A callable function to update application configurations.
 * It's protected by an admin check, and Firebase handles CORS.
 */
exports.updateAppConfig = (0, https_1.onCall)(async (request) => {
    // 1. Security: Verify the user is an authenticated admin.
    // Firebase automatically provides the decoded token in request.auth.
    if (!request.auth || request.auth.token.admin !== true) {
        throw new https_1.HttpsError('permission-denied', 'The function must be called by an administrator.');
    }
    // 2. Get the new config from the data payload.
    const newConfig = request.data;
    if (!newConfig) {
        throw new https_1.HttpsError('invalid-argument', 'No configuration data was provided.');
    }
    // 3. Update the settings in Firestore.
    try {
        await db.doc(APP_SETTINGS_PATH).set(newConfig, { merge: true });
        return { success: true, message: 'Settings updated.' };
    }
    catch (error) {
        console.error('Error in updateAppConfig:', error);
        throw new https_1.HttpsError('internal', 'Failed to update application settings.');
    }
});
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