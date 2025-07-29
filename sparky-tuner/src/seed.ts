/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { logger } from 'firebase-functions/v2';
import * as admin from 'firebase-admin';
import * as fs from 'fs';
import * as path from 'path';
if (admin.apps.length === 0) {
  admin.initializeApp();
}


/**
 * A callable function to seed the database with "golden examples".
 * This function is restricted to admin users. It reads from a bundled
 * `training_data.jsonl` file and creates project documents in the
 * admin's primary workspace.
 */
export const seedGoldenExamples = onCall({cors: true}, async (request) => {
  // 1. Security Check: Ensure the user is an admin.
  if (request.auth?.token.isAdmin !== true) {
    throw new HttpsError('permission-denied', 'You must be an admin to perform this action.');
  }

  const ADMIN_WORKSPACE_ID = process.env.ADMIN_WORKSPACE_ID;
  if (!ADMIN_WORKSPACE_ID) {
    logger.error('ADMIN_WORKSPACE_ID environment variable not set.');
    throw new HttpsError('internal', 'Server configuration is incomplete. Please set ADMIN_WORKSPACE_ID.');
  }

  logger.info(`Seeding started by admin: ${request.auth.uid}`);
  const db = admin.firestore();

  try {
    // The file is at the project root. When deployed, __dirname is inside 'sparky-tuner/lib'.
    // We need to go up two levels to reach the project root.
    // Note: This requires the deploy process to include files from the root.
    const filePath = path.join(__dirname, '..', '..', 'training_data.jsonl');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const lines = fileContent.split('\n').filter(line => line.trim() !== '');

    const projectsRef = db.collection('workspaces').doc(ADMIN_WORKSPACE_ID).collection('projects');
    const batch = db.batch();

    for (const line of lines) {
      const lineObject = JSON.parse(line);
      // Find the 'model' part in the contents array
      const modelPart = lineObject.contents.find((c: any) => c.role === 'model');

      if (!modelPart?.parts?.[0]?.text) {
        logger.warn('Skipping malformed line in training_data.jsonl:', line);
        continue;
      }

      const projectBlueprint = JSON.parse(modelPart.parts[0].text);

      // Normalize title from the varied field names in the source file
      const title = projectBlueprint.title || projectBlueprint.guideTitle || projectBlueprint.storyTitle || 'Untitled Seeded Project';

      const newProjectRef = projectsRef.doc();
      batch.set(newProjectRef, {
        ...projectBlueprint,
        name: title, // Use the normalized title for the name field for compatibility
        title: title, // Ensure the title field is set consistently
        createdDate: admin.firestore.FieldValue.serverTimestamp(),
        modifiedDate: admin.firestore.FieldValue.serverTimestamp(),
        isArchived: false,
      });
    }

    await batch.commit();

    const message = `Seeding complete. Successfully added ${lines.length} projects.`;
    logger.info(message);
    return { status: 'success', message };

  } catch (error: any) {
    logger.error('An error occurred during the seeding process:', { error: error.message, stack: error.stack });
    throw new HttpsError('internal', 'Failed to seed golden examples. Check logs for details.');
  }
});