/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as admin from "firebase-admin";
import {logger} from "firebase-functions/v2";
import {onCall, HttpsError, CallableRequest} from "firebase-functions/v2/https";
import {onObjectFinalized, StorageEvent} from "firebase-functions/v2/storage";

admin.initializeApp();
const db = admin.firestore();

/**
 * Marks a project in Firestore as suitable for inclusion in AI training data.
 * This is intended to be called from the WorkshopEditor in the frontend.
 */
export const markForTuning = onCall(async (request: CallableRequest<{ projectId: string; originalPrompt: string }>) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "The function must be called while authenticated.");
  }
  const {projectId, originalPrompt} = request.data;
  if (!projectId || !originalPrompt) {
    throw new HttpsError("invalid-argument", "Missing 'projectId' or 'originalPrompt'.");
  }

  try {
    const trainingDocRef = db.collection("ai_training_data").doc(projectId);
    await trainingDocRef.set({
      prompt: originalPrompt,
      is_for_training: true,
      markedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, {merge: true});
    logger.info(`Project ${projectId} marked for tuning.`);
    return {success: true, message: "Project successfully marked for tuning."};
  } catch (error) {
    logger.error("Error marking project for tuning:", error);
    throw new HttpsError("internal", "Failed to mark project for tuning.");
  }
});

/**
 * A storage-triggered function that could start a Vertex AI fine-tuning job
 * when a new training data file is uploaded.
 */
export const triggerVertexAIFineTune = onObjectFinalized({
  bucket: "ai-play-learn-app.appspot.com", // Assumes default bucket
}, async (event: StorageEvent) => {
  logger.info(`New training data file detected: ${event.data.name}`);
  // Placeholder for Vertex AI fine-tuning job logic
  // This could trigger the fine-tuning function from Faza 3 of the plan.
  return;
});

/**
 * Updates the active AI model endpoint in the app's configuration.
 * Requires admin privileges.
 */
export const updateActiveModelEndpoint = onCall(async (request: CallableRequest<{ newEndpoint: string }>) => {
  // 1. Check for admin privileges
  // Note: For this to work, you must set a custom claim 'admin: true' on the user's token.
  if (!request.auth?.token.admin) {
    logger.warn(`Non-admin user ${request.auth?.uid} attempted to update model endpoint.`);
    throw new HttpsError("permission-denied", "Must be an admin to call this function.");
  }

  const { newEndpoint } = request.data;

  // 2. Validate the input
  if (!newEndpoint || typeof newEndpoint !== 'string' || !newEndpoint.startsWith('projects/')) {
      throw new HttpsError('invalid-argument', 'A valid model endpoint string is required.');
  }

  try {
    // 3. Update the configuration document in Firestore
    const configRef = db.collection('app_config').doc('settings');
    await configRef.set({
        tunedModelEndpoint: newEndpoint,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedBy: request.auth.uid,
    }, { merge: true });

    logger.info(`Active model endpoint updated to ${newEndpoint} by admin ${request.auth.uid}`);
    return { success: true, message: "Model endpoint updated successfully!" };

  } catch (error) {
    logger.error("Error updating model endpoint in Firestore:", error);
    throw new HttpsError("internal", "Failed to update model endpoint configuration.");
  }
});
