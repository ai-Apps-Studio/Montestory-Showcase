/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { VertexAI } from '@google-cloud/vertexai';
import cors from 'cors';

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
const corsHandler = cors({ origin: true });

//==============================================================================
// HTTP-Triggered Functions (v1)
//==============================================================================

/**
 * An HTTP function that returns public application configurations.
 * It's wrapped in the CORS handler to allow cross-origin requests from the web app.
 */
export const getAppConfig = functions.https.onRequest((request, response) => {
  corsHandler(request, response, async () => {
    try {
      const settingsSnap = await db.doc(APP_SETTINGS_PATH).get();
      const storedSettings = settingsSnap.data() || {};
      const config = {
        version: '1.0.0', // This could also come from settings
        ...storedSettings,
      };
      response.status(200).json(config);
    } catch (error) {
      console.error('Error fetching app config:', error);
      response.status(500).send('Internal Server Error');
    }
  });
});

/**
 * An HTTP function to update application configurations.
 * It's protected by CORS and an admin check.
 */
export const updateAppConfig = functions.https.onRequest((request, response) => {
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
    } catch (error) {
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
export const generateContent = onCall(async (request) => {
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

    console.log(`Using model: ${modelToUse}`);

    const vertex_ai = new VertexAI({ project: process.env.GCLOUD_PROJECT, location: LOCATION });
    const generativeModel = vertex_ai.getGenerativeModel({ model: modelToUse });

    const result = await generativeModel.generateContent(prompt);
    const response = result.response;
    const text = response.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      console.warn('Model response was empty or blocked for prompt.');
      throw new HttpsError('not-found', 'The model did not return any content. The prompt may have been blocked by safety filters.');
    }

    // The client-side `CreateProjectFlow` expects the data to be in the shape { text: '...' }
    return { text };
  } catch (error) {
    console.error('Error during Vertex AI content generation:', error);
    if (error instanceof HttpsError) throw error;
    throw new HttpsError('internal', 'An unexpected error occurred while generating content.');
  }
});

/**
 * A callable function that creates a new project document in Firestore
 * based on a generated blueprint.
 */
export const createProject = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'The function must be called while authenticated.');
  }
  const { blueprintText, originalPrompt, workspaceId } = request.data;
  if (!blueprintText || !originalPrompt || !workspaceId) {
    throw new HttpsError('invalid-argument', 'Missing required arguments: blueprintText, originalPrompt, or workspaceId.');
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

  } catch (error) {
    console.error(`Error creating project for user ${ownerUid}:`, error);
    if (error instanceof HttpsError) throw error;
    throw new HttpsError('internal', 'An unexpected error occurred while creating the project.');
  }
});
