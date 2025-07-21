/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as admin from "firebase-admin";
import {logger} from "firebase-functions/v2";
import {onCall, HttpsError, CallableRequest} from "firebase-functions/v2/https";
import {onObjectFinalized, StorageEvent} from "firebase-functions/v2/storage";
import {onSchedule} from "firebase-functions/v2/scheduler";
import {getStorage} from "firebase-admin/storage";

admin.initializeApp();
const db = admin.firestore();
const storage = getStorage();

// --- Helper function to check for Admin privileges ---
function assertIsAdmin(request: CallableRequest): void {
  if (!request.auth?.token.admin) {
    logger.warn(`Non-admin user ${request.auth?.uid} attempted a privileged action.`);
    throw new HttpsError("permission-denied", "This function requires administrator privileges.");
  }
}

/**
 * Updates the active AI model endpoint in the app's configuration.
 * Requires admin privileges.
 */
export const updateActiveModelEndpoint = onCall<{ newEndpoint: string }>(async (request) => {
  assertIsAdmin(request);
  const { newEndpoint } = request.data;

  if (!newEndpoint || typeof newEndpoint !== 'string' || !newEndpoint.startsWith('projects/')) {
      throw new HttpsError('invalid-argument', 'A valid model endpoint string is required.');
  }

  try {
    const configRef = db.collection('config').doc('app_settings');
    await configRef.set({
        tunedModelEndpoint: newEndpoint,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedBy: request.auth?.uid,
    }, { merge: true });

    logger.info(`Active model endpoint updated to ${newEndpoint} by admin ${request.auth?.uid}`);
    return { success: true, message: "Model endpoint updated successfully!" };
  } catch (error) {
    logger.error("Error updating model endpoint in Firestore:", error);
    throw new HttpsError("internal", "Failed to update model endpoint configuration.");
  }
});

/**
 * Seeds the database with "golden examples" from a training file.
 * This function reads a .jsonl file from Cloud Storage and creates
 * corresponding projects and templates in Firestore.
 * Requires admin privileges.
 */
export const seedGoldenExamples = onCall<{filePath: string}>(async (request) => {
    assertIsAdmin(request);
    const { filePath } = request.data; // e.g., 'training_data.jsonl'
    const adminId = request.auth?.uid;

    if (!filePath) {
        throw new HttpsError('invalid-argument', 'A file path in Cloud Storage must be provided.');
    }

    logger.info(`Starting golden example seeding from ${filePath} by admin ${adminId}.`);
    const bucket = storage.bucket('vertex-bucket-sparky-firebase');
    const file = bucket.file(filePath);

    try {
        const [exists] = await file.exists();
        if (!exists) {
            throw new HttpsError('not-found', `The file ${filePath} does not exist in the default bucket.`);
        }

        // Correctly access the Buffer from the returned array before calling .toString()
        const fileContents = (await file.download())[0].toString('utf-8');
        const lines = fileContents.split('\n').filter(line => line.trim() !== '');
        let lineCount = 0;

        for (const line of lines) {
            lineCount++;
            const trainingExample = JSON.parse(line);
            const projectBlueprint = JSON.parse(trainingExample.output_text);

            const projectRef = db.collection('projects').doc();
            await projectRef.set({
                ...projectBlueprint,
                ownerId: adminId,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
            });

            const templateRef = db.collection('templates').doc();
            await templateRef.set({
                ...projectBlueprint,
                creatorId: adminId,
                creatorName: 'Sparky Admin',
                originalProjectId: projectRef.id,
                status: 'approved',
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                numberOfUses: 0,
            });
        }

        const successMsg = `Seeding complete. Processed ${lineCount} examples from ${filePath}.`;
        logger.info(successMsg);
        return { success: true, message: successMsg };

    } catch (error) {
        logger.error(`Error during seeding process at line ${error instanceof SyntaxError ? 'unknown (JSON parse error)' : 'unknown'}:`, error);
        throw new HttpsError('internal', 'An error occurred during the seeding process. Check logs.');
    }
});


/**
 * A scheduled function that runs daily to collect new training data,
 * format it as JSONL, and upload it to Cloud Storage for fine-tuning.
 */
export const dailyDataCollector = onSchedule("every 24 hours", async () => {
  logger.info("Starting daily data collection for AI training.");

  const trainingDataQuery = db.collection("ai_training_data")
    .where("is_for_training", "==", true)
    .where("exported_to_gcs", "==", false);

  const snapshot = await trainingDataQuery.get();

  if (snapshot.empty) {
    logger.info("No new training data to collect today.");
    // Scheduled functions should not return a value.
    return;
  }

  let jsonlContent = "";
  const docsToUpdate: FirebaseFirestore.DocumentReference[] = [];

  snapshot.forEach(doc => {
    const data = doc.data();
    // Assuming the data has `input_text` and `output_text` fields
    const line = JSON.stringify({
      input_text: data.prompt,
      output_text: data.completion,
    });
    jsonlContent += line + "\n";
    docsToUpdate.push(doc.ref);
  });

  const date = new Date().toISOString().split('T')[0];
  const fileName = `training-export-${date}.jsonl`;
  const bucket = storage.bucket('vertex-bucket-sparky-firebase'); // Use the dedicated Vertex AI bucket

  const file = bucket.file(`training-data/${fileName}`);

  try {
    await file.save(jsonlContent, { contentType: 'application/jsonl' });
    logger.info(`Successfully uploaded ${fileName} to Cloud Storage.`);

    // After successful upload, mark documents as exported
    const batch = db.batch();
    docsToUpdate.forEach(ref => {
      batch.update(ref, { exported_to_gcs: true });
    });
    await batch.commit();
    logger.info(`Marked ${docsToUpdate.length} documents as exported.`);

  } catch (error) {
    logger.error("Failed to upload training data or update documents:", error);
    // The error is logged, no need to return anything.
    return;
  }
});

// --- Existing Functions ---

export const markForTuning = onCall<{ projectId: string; originalPrompt: string }>(async (request) => {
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
      exported_to_gcs: false, // Add this flag for the collector
      markedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, {merge: true});
    logger.info(`Project ${projectId} marked for tuning.`);
    return {success: true, message: "Project successfully marked for tuning."};
  } catch (error) {
    logger.error("Error marking project for tuning:", error);
    throw new HttpsError("internal", "Failed to mark project for tuning.");
  }
});

export const triggerVertexAIFineTune = onObjectFinalized({
  bucket: "vertex-bucket-sparky-firebase",
}, async (event: StorageEvent) => {
  logger.info(`New training data file detected: ${event.data.name}`);
  // Placeholder for Vertex AI fine-tuning job logic
  return;
});
