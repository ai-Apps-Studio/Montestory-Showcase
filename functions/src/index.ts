/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { VertexAI } from "@google-cloud/vertexai";

// Initialize Firebase Admin SDK once to prevent errors.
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
  // Ensure the user is authenticated.
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "The function must be called while authenticated."
    );
  }

  const { prompt } = data;
  if (!prompt || typeof prompt !== 'string') {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "The function must be called with a 'prompt' string argument."
    );
  }

  try {
    // Initialize the Vertex AI client.
    const vertex_ai = new VertexAI({ project: process.env.GCLOUD_PROJECT, location: 'us-central1' });

    // --- FLEXIBLE MODEL LOGIC ---
    // 1. Read the configuration from Firestore.
    const configRef = db.doc('config/app_settings');
    const configSnap = await configRef.get();
    const tunedModelEndpoint = configSnap.data()?.tunedModelEndpoint;

    // 2. Choose the model: the tuned one if available, otherwise the base model.
    const modelToUse = tunedModelEndpoint || 'gemini-1.5-flash-001';
    functions.logger.info(`Using model: ${modelToUse}`);

    // 3. Initialize the generative model with the correct ID.
    const generativeModel = vertex_ai.getGenerativeModel({ model: modelToUse });

    const resp = await generativeModel.generateContent(prompt);
    const responseText = resp.response.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    if (!responseText) {
        // This can happen if the model returns no candidates or a blocked response.
        throw new functions.https.HttpsError('not-found', 'The model did not return any content. The prompt may have been blocked.');
    }

    return { text: responseText };

  } catch (error) {
    functions.logger.error("Error calling Vertex AI:", error);
    // Avoid leaking internal error details to the client, unless it's a specific HttpsError.
    if (error instanceof functions.https.HttpsError) {
        throw error;
    }
    throw new functions.https.HttpsError(
      "internal",
      "Failed to generate content from Vertex AI."
    );
  }
});

/**
 * A callable function that receives a project blueprint, saves it to Firestore,
 * and returns the newly created document, including its ID.
 */
export const createProject = functions.https.onCall(async (data, context) => {
  // Ensure the user is authenticated.
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "The function must be called while authenticated."
    );
  }

  const { blueprintText, originalPrompt } = data;
  if (!blueprintText || typeof blueprintText !== 'string' || !originalPrompt || typeof originalPrompt !== 'string') {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "The function must be called with 'blueprintText' and 'originalPrompt'."
    );
  }

  try {
    const blueprint = JSON.parse(blueprintText);

    const newProjectData = {
      ...blueprint,
      ownerId: context.auth.uid,
      originalPrompt: originalPrompt,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const projectRef = await db.collection('projects').add(newProjectData);

    // Return the complete project data, including the new ID.
    return { ...newProjectData, id: projectRef.id };

  } catch (error) {
    console.error("Error creating project in Firestore:", error);
    if (error instanceof SyntaxError) {
      throw new functions.https.HttpsError("invalid-argument", "The blueprint text was not valid JSON.");
    }
    throw new functions.https.HttpsError("internal", "Failed to create project.");
  }
});