/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as admin from 'firebase-admin';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { VertexAI } from '@google-cloud/vertexai';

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
export const generateContent = onCall(async (request) => {
  // 1. Authentication and Input Validation
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'The function must be called while authenticated.');
  }
  const prompt = request.data.prompt;
  if (!prompt || typeof prompt !== 'string') {
    throw new HttpsError('invalid-argument', 'The function must be called with a "prompt" string argument.');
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
    const vertex_ai = new VertexAI({ project: process.env.GCLOUD_PROJECT, location: LOCATION });
    const generativeModel = vertex_ai.getGenerativeModel({ model: modelToUse });

    const result = await generativeModel.generateContent(prompt);
    const response = result.response;
    const text = response.candidates?.[0]?.content?.parts?.[0]?.text;

    // 4. Handle cases where the model returns no content (e.g., safety filters)
    if (!text) {
      console.warn('Model response was empty or blocked for prompt.');
      throw new HttpsError('not-found', 'The model did not return any content. The prompt may have been blocked by safety filters.');
    }

    return { data: text };
  } catch (error) {
    console.error('Error during Vertex AI content generation:', error);
    // Re-throw specific HttpsError to the client
    if (error instanceof HttpsError) {
      throw error;
    }
    // Throw a generic internal error for all other exceptions
    throw new HttpsError('internal', 'An unexpected error occurred while generating content.');
  }
});
