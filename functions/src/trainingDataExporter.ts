/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import * as logger from "firebase-functions/logger";

// Initialize Firebase Admin SDK if not already done
if (admin.apps.length === 0) {
  admin.initializeApp();
}

const db = admin.firestore();
const storage = admin.storage();

/**
 * Exports all documents from the 'training_data_golden_examples' collection to a .jsonl file in Cloud Storage.
 * This function is currently open and has NO AUTHENTICATION CHECKS. For development/debugging only.
 */
export const exportTrainingData = onCall(async (request) => {
  logger.info("Starting unauthenticated export of training data.");

  try {
    const snapshot = await db.collection("training_data_golden_examples").get();
    
    if (snapshot.empty) {
      logger.warn("No documents found in 'training_data_golden_examples' to export.");
      return { status: "no-data", message: "No documents found to export." };
    }

    const jsonlData = snapshot.docs
      .map((doc) => JSON.stringify(doc.data()))
      .join("\n");

    const bucketName = (process.env.GCLOUD_PROJECT || 'default-project') + "_exports";
    const bucket = storage.bucket(bucketName);
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const fileName = `training-exports/export-${timestamp}.jsonl`;
    const file = bucket.file(fileName);

    await file.save(jsonlData, { contentType: "application/jsonl" });

    const successMsg = `Successfully exported ${snapshot.size} records to gs://${bucketName}/${fileName}.`;
    logger.info(successMsg);
    return { status: "success", message: successMsg, file: `gs://${bucketName}/${fileName}` };

  } catch (error: any) {
    logger.error("Error during training data export:", error);
    // Correctly using the imported HttpsError class
    throw new HttpsError('internal', 'An unexpected error occurred during the export.', error.message);
  }
});