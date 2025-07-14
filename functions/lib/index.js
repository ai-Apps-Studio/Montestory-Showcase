"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.runExportNow = exports.generate_initial_training_data = exports.helloSparky = void 0;
const https_1 = require("firebase-functions/v2/https");
const logger = __importStar(require("firebase-functions/logger"));
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
const storage_1 = require("firebase-admin/storage");
const fs = __importStar(require("fs"));
const readline = __importStar(require("readline"));
const path = __importStar(require("path"));
// Initialize Firebase Admin SDK.
// The SDK automatically finds credentials in a deployed environment.
(0, app_1.initializeApp)();
const db = (0, firestore_1.getFirestore)();
const storage = (0, storage_1.getStorage)();
/**
 * A simple function to confirm backend connectivity.
 */
exports.helloSparky = (0, https_1.onRequest)((request, response) => {
    logger.info("The helloSparky function was triggered!", { structuredData: true });
    response.json({ message: "Successfully connected to the backend!" });
});
/**
 * Reads the `training_data.jsonl` file and seeds the `ai_training_data`
 * collection in Firestore with the "golden examples". This is additive.
 */
exports.generate_initial_training_data = (0, https_1.onRequest)({ timeoutSeconds: 300 }, async (request, response) => {
    logger.info("generate_initial_training_data was called!");
    // The path to the training data relative to the `functions` directory.
    const trainingDataPath = path.join(__dirname, "..", "training_data.jsonl");
    const trainingDataCollection = db.collection("ai_training_data");
    let linesProcessed = 0;
    let linesErrored = 0;
    try {
        if (!fs.existsSync(trainingDataPath)) {
            const errorMessage = `Training data file not found. Please ensure 'training_data.jsonl' is in the 'functions' directory.`;
            logger.error(errorMessage, { path: trainingDataPath });
            response.status(404).json({ error: errorMessage });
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
                if (line.trim() === "")
                    continue;
                const { input_text, output_text } = JSON.parse(line);
                const docRef = trainingDataCollection.doc();
                batch.set(docRef, {
                    prompt: input_text,
                    completion: output_text,
                    type: "golden_example",
                    is_for_training: true,
                    exported_to_gcs: false,
                    createdAt: firestore_1.FieldValue.serverTimestamp(),
                });
                linesProcessed++;
            }
            catch (parseError) {
                linesErrored++;
                logger.error(`Error parsing line: ${line}`, parseError);
            }
        }
        await batch.commit();
        const successMessage = `Database seeding finished. Processed: ${linesProcessed}, Errored: ${linesErrored}.`;
        logger.info(successMessage);
        response.json({ message: successMessage });
    }
    catch (error) {
        logger.error("Error during database seeding:", error);
        response.status(500).json({ error: "Failed to seed database." });
    }
});
/**
* Exports data marked for training from Firestore to a JSONL file
* in Google Cloud Storage.
*/
exports.runExportNow = (0, https_1.onRequest)({ timeoutSeconds: 540 }, async (request, response) => {
    logger.info("runExportNow was called!");
    try {
        const snapshot = await db.collection("ai_training_data")
            .where("is_for_training", "==", true)
            .where("exported_to_gcs", "==", false)
            .get();
        if (snapshot.empty) {
            const message = "No new data marked for training found to export.";
            logger.info(message);
            response.json({ message });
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
            batch.update(doc.ref, { exported_to_gcs: true });
        });
        await batch.commit();
        logger.info(`Successfully marked ${snapshot.size} documents as exported in Firestore.`);
        response.json({
            message: `Successfully exported ${snapshot.size} records to GCS.`,
            fileName: fileName,
        });
    }
    catch (error) {
        logger.error("Error during data export:", error);
        response.status(500).json({ error: "Failed to export data." });
    }
});
//# sourceMappingURL=index.js.map