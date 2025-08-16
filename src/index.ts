/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { VertexAI } from '@google-cloud/vertexai';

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
// Manual CORS HTTP Functions (for Admin Settings)
//==============================================================================

/**
 * Helper function to manually set CORS headers for maximum compatibility.
 */
const setCorsHeaders = (request, response) => {
    // IMPORTANT: Replace with your actual domain.
    // For local testing, you might use '*' but it's insecure for production.
    response.set('Access-Control-Allow-Origin', 'https://studio.montessori-workshops.org');
    response.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
};

/**
 * Manually-controlled HTTP function to fetch settings.
 */
export const fetchAdminSettings = functions.https.onRequest(async (request, response) => {
    setCorsHeaders(request, response);

    if (request.method === 'OPTIONS') {
        // This is the preflight request. Respond with 204 No Content.
        response.status(204).send('');
        return;
    }

    try {
        const settingsSnap = await db.doc(APP_SETTINGS_PATH).get();
        const storedSettings = settingsSnap.data() || {};
        const config = {
            version: '1.0.0-manual-cors',
            ...storedSettings,
        };
        response.status(200).json(config);
    } catch (error) {
        console.error('Error in fetchAdminSettings:', error);
        response.status(500).json({ error: 'Internal Server Error' });
    }
});

/**
 * Manually-controlled HTTP function to save settings.
 */
export const saveAdminSettings = functions.https.onRequest(async (request, response) => {
    setCorsHeaders(request, response);

    if (request.method === 'OPTIONS') {
        response.status(204).send('');
        return;
    }

    if (request.method !== 'POST') {
        response.status(405).json({ error: 'Method Not Allowed' });
        return;
    }

    try {
        if (!request.headers.authorization || !request.headers.authorization.startsWith('Bearer ')) {
            response.status(403).json({ error: 'Unauthorized: No authentication token was provided.' });
            return;
        }
        const idToken = request.headers.authorization.split('Bearer ')[1];
        const decodedToken = await admin.auth().verifyIdToken(idToken);

        if (decodedToken.admin !== true) {
            response.status(403).json({ error: 'Unauthorized: Caller is not an administrator.' });
            return;
        }

        const newConfig = request.body;
        await db.doc(APP_SETTINGS_PATH).set(newConfig, { merge: true });
        response.status(200).json({ success: true, message: 'Settings updated.' });
    } catch (error) {
        console.error('Error in saveAdminSettings:', error);
        response.status(500).json({ error: 'Internal Server Error' });
    }
});


//==============================================================================
// Callable Functions (v2) - For other parts of the app
//==============================================================================

export const generateContent = onCall(async (request) => {
  // ... (restul funcției rămâne neschimbat)
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'The function must be called while authenticated.');
  }
  const prompt = request.data.prompt;
  if (!prompt || typeof prompt !== 'string') {
    throw new HttpsError('invalid-argument', 'The function must be called with a "prompt" string argument.');
  }
  try {
    const settingsRef = db.doc(APP_SETTINGS_PATH);
    const settingsSnap = await settingsRef.get();
    const modelToUse = settingsSnap.data()?.tunedModelEndpoint || BASE_MODEL;
    const vertex_ai = new VertexAI({ project: process.env.GCLOUD_PROJECT, location: LOCATION });
    const generativeModel = vertex_ai.getGenerativeModel({ model: modelToUse });
    const result = await generativeModel.generateContent(prompt);
    const response = result.response;
    const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new HttpsError('not-found', 'The model did not return any content.');
    }
    return { text };
  } catch (error) {
    console.error('Error during Vertex AI content generation:', error);
    if (error instanceof HttpsError) throw error;
    throw new HttpsError('internal', 'An unexpected error occurred.');
  }
});

export const createProject = onCall(async (request) => {
  // ... (restul funcției rămâne neschimbat)
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'The function must be called while authenticated.');
  }
  const { blueprintText, originalPrompt, workspaceId } = request.data;
  if (!blueprintText || !originalPrompt || !workspaceId) {
    throw new HttpsError('invalid-argument', 'Missing required arguments.');
  }
  const ownerUid = request.auth.uid;
  try {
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
    return { success: true, projectId: projectRef.id };
  } catch (error) {
    console.error(`Error creating project for user ${ownerUid}:`, error);
    if (error instanceof HttpsError) throw error;
    throw new HttpsError('internal', 'An unexpected error occurred.');
  }
});
