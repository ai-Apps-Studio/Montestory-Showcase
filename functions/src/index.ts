import {onRequest} from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import {initializeApp} from "firebase-admin/app";
import {getFirestore, FieldValue} from "firebase-admin/firestore";
import {getStorage} from "firebase-admin/storage";

import * as fs from "fs";
import * as readline from "readline";
import * as path from "path";

// Initialize Firebase Admin SDK.
// The SDK automatically finds credentials in a deployed environment.
initializeApp();

const db = getFirestore();
const storage = getStorage();

/**
 * A simple function to confirm backend connectivity.
 */
export const helloSparky = onRequest((request, response) => {
  logger.info("The helloSparky function was triggered!", {structuredData: true});
  response.json({message: "Successfully connected to the backend!"});
});
/**
 * Reads the `training_data.jsonl` file and seeds the `ai_training_data`
 * collection in Firestore with the "golden examples". This is additive.
 */
export const generate_initial_training_data = onRequest(
  {timeoutSeconds: 300},
  async (request, response) => {
    logger.info("generate_initial_training_data was called!");

    // The path to the training data relative to the `functions` directory.
    const trainingDataPath = path.join(__dirname, "..", "training_data.jsonl");
    const trainingDataCollection = db.collection("ai_training_data");
    let linesProcessed = 0;
    let linesErrored = 0;

    try {
      if (!fs.existsSync(trainingDataPath)) {
        const errorMessage = `Training data file not found. Please ensure 'training_data.jsonl' is in the 'functions' directory.`;
        logger.error(errorMessage, {path: trainingDataPath});
        response.status(404).json({error: errorMessage});
        return;
      }

      const fileStream = fs.createReadStream(trainingDataPath);
      const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity,
      });

      const batch = db.batch();

      for await (const line of rl) {
        try {
          if (line.trim() === "") continue;

          const {input_text, output_text} = JSON.parse(line);

          const docRef = trainingDataCollection.doc();
          batch.set(docRef, {
            prompt: input_text,
            completion: output_text,
            type: "golden_example",
            is_for_training: true,
            exported_to_gcs: false,
            createdAt: FieldValue.serverTimestamp(),
          });
          linesProcessed++;
        } catch (parseError) {
          linesErrored++;
          logger.error(`Error parsing line: ${line}`, parseError);
        }
      }

      await batch.commit();

      const successMessage = `Database seeding finished. Processed: ${linesProcessed}, Errored: ${linesErrored}.`;
      logger.info(successMessage);
      response.json({message: successMessage});
    } catch (error) {
      logger.error("Error during database seeding:", error);
      response.status(500).json({error: "Failed to seed database."});
    }
  },
);

/**
* Exports data marked for training from Firestore to a JSONL file
* in Google Cloud Storage.
*/
export const runExportNow = onRequest(
  {timeoutSeconds: 540},
  async (request, response) => {
    logger.info("runExportNow was called!");

    try {
      const snapshot = await db.collection("ai_training_data")
          .where("is_for_training", "==", true)
          .where("exported_to_gcs", "==", false)
          .get();

      if (snapshot.empty) {
        const message = "No new data marked for training found to export.";
        logger.info(message);
        response.json({message});
        return;
      }

      const jsonlContent = snapshot.docs.map((doc) => {
        const data = doc.data();
        const trainingLine = {
          prompt: data.prompt,
          completion: data.completion,
        };
        return JSON.stringify(trainingLine);
      }).join("\n");
 // --- ÎMBUNĂTĂȚIRE PENTRU PRODUCȚIE: Folosim variabile de mediu ---
        // Citim numele bucket-ului din configurația sigură a Firebase.
        const BUCKET_NAME = process.env.EXPORT_BUCKET;
        const FOLDER_PATH = process.env.EXPORT_FOLDER_PATH || "sparky-studio-firestore-backups/training-exports";

        // Verificare de siguranță pentru mediul de producție
        if (!BUCKET_NAME) {
          logger.error("EXPORT_BUCKET environment variable not set. Cannot export.");
          throw new functions.https.HttpsError("internal", "Server configuration is incomplete.");
        }

        const bucket = storage.bucket(BUCKET_NAME);
        const timestamp = new Date().toISOString().replace(/:/g, "-");
  const fileName = `${FOLDER_PATH}/training_data_${timestamp}.jsonl`;
  const file = bucket.file(fileName);

  await file.save(jsonlContent, {
    contentType: "application/jsonl",

      });
      logger.info(`Successfully exported ${snapshot.size} records to gs://${BUCKET_NAME}/${fileName}`);

      // Now, mark the documents as exported
      const batch = db.batch();
      snapshot.docs.forEach((doc) => {
        batch.update(doc.ref, {exported_to_gcs: true});
      });
      await batch.commit();
      logger.info(`Successfully marked ${snapshot.size} documents as exported in Firestore.`);

      response.json({
        message: `Successfully exported ${snapshot.size} records to GCS.`,
        fileName: fileName,
      });
    } catch (error) {
      logger.error("Error during data export:", error);
      response.status(500).json({error: "Failed to export data."});
    }
  },
);
