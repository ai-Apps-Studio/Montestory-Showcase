/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { VertexAI } from '@google-cloud/vertexai';

if (admin.apps.length === 0) {
  admin.initializeApp();
}
const db = admin.firestore();

/**
 * A callable function that generates content using Vertex AI.
 * It dynamically uses a fine-tuned model if one is specified in the app settings,
 * otherwise it falls back to the base Gemini model.
 */
export const generateContent = functions.https.onCall(async (data, context) => {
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
    const vertex_ai = new VertexAI({ project: process.env.GCLOUD_PROJECT, location: 'us-central1' });
// Înlocuiți cu ID-ul real al modelului dumneavoastră din consola Vertex AI
const model = 'projects/173830137578/locations/us-central1/models/4943214062969290752@1';
// --- LOGICA FLEXIBILĂ ---
  // 1. Citim configurația din Firestore
  const configRef = db.doc('config/app_settings');
  const configSnap = await configRef.get();
  const tunedModelEndpoint = configSnap.data()?.tunedModelEndpoint;

  // 2. Alegem modelul: cel antrenat dacă există, altfel cel de bază
  const modelToUse = tunedModelEndpoint || 'gemini-1.5-flash-001';
  functions.logger.info(`Using model: ${modelToUse}`);
  // 3. Inițializăm modelul generativ cu ID-ul corect
  const generativeModel = vertex_ai.getGenerativeModel({ model: modelToUse });
    const baseModel = 'gemini-2.5-flash';
    const tunedModelEndpoint = settings.tunedModelEndpoint;
    const modelToUse = tunedModelEndpoint || baseModel;

    console.log(`Using model: ${modelToUse}`);
    const result = await generativeModel.generateContent(prompt);
    const response = result.response;
    const text = response.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      // This can happen if the model returns no candidates or a blocked response.
      throw new functions.https.HttpsError('not-found', 'The model did not return any content. The prompt may have been blocked.');
    }

    return { data: text };
  } catch (error) {
    console.error('Error generating content with Vertex AI:', error);
    throw new functions.https.HttpsError('internal', 'Failed to generate content.');
  }
});
