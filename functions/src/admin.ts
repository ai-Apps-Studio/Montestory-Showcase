/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// v1 imports for callable functions
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import * as fs from 'fs';
import * as readline from 'readline';

// v2 import for scheduled functions
import { onSchedule } from 'firebase-functions/v2/scheduler';

/**
 * A developer-triggered function to populate the database with initial examples.
 * This is a v1 callable function.
 */
export const seedGoldenExamples = functions.https.onCall(async (request) => {
  // Security Check
  if (!request.auth || !request.auth.token.admin) {
    throw new functions.https.HttpsError('permission-denied', 'You must be an administrator to call this function.');
  }

  const ADMIN_USER_ID = request.auth.uid;
  const ADMIN_USER_NAME = request.auth.token.name || 'Sparky Admin';
  const TRAINING_DATA_PATH = './training_data.jsonl';

  if (!fs.existsSync(TRAINING_DATA_PATH)) {
    throw new functions.https.HttpsError('not-found', 'training_data.jsonl not found. Make sure it is bundled with the function.');
  }

  const db = admin.firestore(); // Initialize DB inside the function
  const fileStream = fs.createReadStream(TRAINING_DATA_PATH);
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  const promises: Promise<any>[] = [];
  let lineCount = 0;

  for await (const line of rl) {
    try {
      lineCount++;
      const trainingExample = JSON.parse(line);
      const projectBlueprint = JSON.parse(trainingExample.output_text);

      const projectRef = db.collection('projects').doc();
      promises.push(projectRef.set({
        ...projectBlueprint,
        ownerId: ADMIN_USER_ID,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      }));

      const templateRef = db.collection('templates').doc();
      promises.push(templateRef.set({
        ...projectBlueprint,
        creatorId: ADMIN_USER_ID,
        creatorName: ADMIN_USER_NAME,
        originalProjectId: projectRef.id,
        status: 'approved',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        numberOfUses: 0,
        averageRating: 0,
        price: 0,
      }));
    } catch (error: any) {
      console.error(`Error processing line ${lineCount}:`, error);
    }
  }

  await Promise.all(promises);
  return { message: `Successfully processed ${lineCount} examples.` };
});

/**
 * A scheduled function that runs daily. This is a placeholder for future logic
 * to automatically collect high-quality user-generated examples for tuning.
 * This is a v2 scheduled function.
 */
export const dailyDataCollector = onSchedule('every 24 hours', async (event) => {
    console.log('Executing daily data collection task.');

    // const db = admin.firestore(); // Initialize DB when logic is added

    // --- FUTURE LOGIC ---
    // 1. Query 'projects' for items marked as 'high_quality_example'.
    // 2. Format them into the required JSONL structure.
    // 3. Append to a new file in Cloud Storage.
    // --- END FUTURE LOGIC ---

    console.log('Daily data collection task finished. No action taken (placeholder).');
});
