/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onSchedule } from "firebase-functions/v2/scheduler";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from 'firebase-admin';
import { Storage } from '@google-cloud/storage';
import * as readline from 'readline';

if (admin.apps.length === 0) {
  admin.initializeApp();
}
const db = admin.firestore();
const storage = new Storage();

/**
 * A scheduled function that runs daily to export high-quality examples
 * from Firestore to a JSONL file in Google Cloud Storage for fine-tuning.
 */
export const dailyDataCollector = onSchedule("every 24 hours", async (event) => {
  const bucketName = 'vertex-bucket-sparky-firebase';
  const filePath = 'sparky-studio-firestore-backups/training-exports';
  const candidatesCollection = db.collection('tuning_candidates');

  try {
    const snapshot = await candidatesCollection.where('exported_to_gcs', '==', false).get();

    if (snapshot.empty) {
      console.log('No new tuning candidates to export.');
      return;
    }

    let jsonlContent = '';
    const docsToUpdate: FirebaseFirestore.DocumentReference[] = [];

    snapshot.forEach(doc => {
      const data = doc.data();
      if (data.prompt && data.completion) {
        const trainingExample = {
          messages: [
            { author: "user", content: data.prompt },
            { author: "model", content: data.completion },
          ],
        };
        jsonlContent += JSON.stringify(trainingExample) + '\n';
        docsToUpdate.push(doc.ref);
      }
    });

    if (!jsonlContent) {
        console.log('No valid candidates found to create a JSONL file.');
        return;
    }

    const date = new Date().toISOString().split('T')[0];
    const fileName = `${filePath}/training_data_${date}.jsonl`;
    const file = storage.bucket(bucketName).file(fileName);

    await file.save(jsonlContent, { contentType: 'application/jsonl' });
    console.log(`Successfully exported ${snapshot.size} candidates to gs://${bucketName}/${fileName}`);

    const batch = db.batch();
    docsToUpdate.forEach(ref => {
      batch.update(ref, { exported_to_gcs: true });
    });
    await batch.commit();
    console.log(`Marked ${docsToUpdate.length} candidates as exported.`);

  } catch (error) {
    console.error('Error exporting tuning data:', error);
    // For scheduled functions, it's better to log the error and return
    return;
  }
});

/**
 * A callable function to mark a project as a high-quality example for tuning.
 * This function would be called from the UI.
 */
export const markForTuning = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'The function must be called while authenticated.');
  }
  const { projectId, originalPrompt } = request.data;
  if (!projectId || !originalPrompt) {
    throw new HttpsError('invalid-argument', 'Missing projectId or originalPrompt.');
  }

  const projectRef = db.collection('projects').doc(projectId);
  const projectSnap = await projectRef.get();

  if (!projectSnap.exists) {
    throw new HttpsError('not-found', 'Project not found.');
  }

  const projectData = projectSnap.data();
  const completion = JSON.stringify(projectData);

  const tuningRef = db.collection('tuning_candidates').doc();
  await tuningRef.set({
    prompt: originalPrompt,
    completion: completion,
    sourceProjectId: projectId,
    markedBy: request.auth.uid,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    exported_to_gcs: false,
  });

  return { success: true, message: `Project ${projectId} marked for tuning.` };
});

/**
 * Seeds the database with golden examples by reading a JSONL file from GCS.
 * This function is intended to be called once by an admin from the UI.
 */
export const seedGoldenExamples = onCall({
    timeoutSeconds: 540,
    memory: '1GiB'
}, async (request) => {
    if (!request.auth) {
        throw new HttpsError('unauthenticated', 'The function must be called while authenticated.');
    }

    const BUCKET_NAME = 'vertex-bucket-sparky-firebase';
    const TRAINING_DATA_PATH = 'training_data.jsonl';
    const ADMIN_USER_ID = request.auth.uid;
    const ADMIN_USER_NAME = request.auth.token.name || 'Sparky Admin';

    console.log(`Starting seeding process for user ${ADMIN_USER_ID}`);
/**
 * Updates the application's active model endpoint in Firestore.
 *
 * In a real-world automated pipeline, this function would be triggered by a
 * Pub/Sub message sent from the completed Vertex AI Pipeline job.
 * For now, it's a callable function an admin can trigger manually or from a script.
 */
export const updateActiveModelEndpoint = onCall(async (request) => {
  // For a callable function, we restrict it to admins.
  if (!request.auth?.token.admin) {
      throw new HttpsError(
          "permission-denied",
          "Only an administrator can perform this action."
      );
  }

  const { newModelEndpoint } = request.data;
  if (!newModelEndpoint || typeof newModelEndpoint !== 'string' || !newModelEndpoint.startsWith('projects/')) {
      throw new HttpsError(
          "invalid-argument",
          "The function must be called with a valid 'newModelEndpoint' string."
      );
  }

  console.log(`MANUAL/AUTOMATED UPDATE: Setting active model to: ${newModelEndpoint}`);

  const configRef = db.doc('config/app_settings');
  await configRef.set({ tunedModelEndpoint: newModelEndpoint }, { merge: true });
  
  return { success: true, message: "Model endpoint updated successfully." };
});
    const file = storage.bucket(BUCKET_NAME).file(TRAINING_DATA_PATH);
    const [exists] = await file.exists();
    if (!exists) {
        throw new HttpsError('not-found', `File not found in GCS: gs://${BUCKET_NAME}/${TRAINING_DATA_PATH}`);
    }

    const fileStream = file.createReadStream();
    const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

    let lineCount = 0;
    const batch = db.batch();

    for await (const line of rl) {
        try {
            lineCount++;
            const trainingExample = JSON.parse(line);
            // The new format has the blueprint inside messages[1].content
            const projectBlueprint = JSON.parse(trainingExample.messages[1].content);

            const projectRef = db.collection('projects').doc();
            batch.set(projectRef, {
                ...projectBlueprint,
                ownerId: ADMIN_USER_ID,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
            });

            const templateRef = db.collection('templates').doc();
            batch.set(templateRef, {
                ...projectBlueprint,
                creatorId: ADMIN_USER_ID,
                creatorName: ADMIN_USER_NAME,
                originalProjectId: projectRef.id,
                status: 'approved',
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                numberOfUses: 0,
                averageRating: 0,
                price: 0,
            });
        } catch (error) {
            console.error(`Error processing line ${lineCount}:`, error);
        }
    }

    await batch.commit();
    console.log(`Seeding complete. Processed ${lineCount} examples.`);
    return { success: true, message: `Successfully seeded ${lineCount} projects and templates.` };
});
