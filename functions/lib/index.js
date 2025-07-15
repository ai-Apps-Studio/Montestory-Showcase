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
const admin = __importStar(require("firebase-admin"));
admin.initializeApp();
const db = admin.firestore();
const storage = admin.storage();
/**
 * A simple callable function that returns a hello world message.
 * This is used to verify that the frontend can communicate with the backend.
 * @see {@link https://firebase.google.com/docs/functions/callable}
 */
exports.helloSparky = (0, https_1.onCall)((request) => {
    // The v2 syntax uses `request.auth` instead of `context.auth`
    // Authentication is not required for this simple function.
    logger.info("The helloSparky function was triggered!", { structuredData: true });
    return {
        message: `Hello from the backend! The time is ${new Date().toISOString()}`,
    };
});
/**
 * A placeholder function for a daily maintenance task.
 * In a real-world scenario, this could be used to clean up old data,
 * aggregate stats, or perform other routine tasks.
 * @see {@link https://firebase.google.com/docs/functions/schedule-functions}
 */
// Note: This function is not currently used in the frontend.
// export const dailyMaintenance = onSchedule("every 24 hours", async (event) => {
//   logger.log("Running daily maintenance job!");
//   // Add maintenance logic here.
//   return null;
// });
/**
 * This function is triggered by a client-side call and is used to
 * populate the Firestore database with initial training data.
 */
exports.generate_initial_training_data = (0, https_1.onCall)(async (request) => {
    // The v2 syntax uses `request.auth` to check for authentication.
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "The function must be called by an authenticated user.");
    }
    logger.info("generate_initial_training_data was called!");
    const goldenExamples = [
        {
            input_text: "Create a coloring page of a friendly dragon.",
            output_text: "A whimsical, cartoon-style dragon with large, kind eyes, holding a flower. The dragon should have simple, bold outlines and large, easy-to-color sections. No background.",
        },
        {
            input_text: "Generate a treasure map for a pirate-themed birthday party.",
            output_text: "An old, parchment-style treasure map with a dotted line path leading from a pirate ship to an 'X' that marks the spot. Include classic illustrations like a compass rose, a sea monster, and a skull-and-crossbones island. The style should be hand-drawn and adventurous.",
        },
    ];
    const batch = db.batch();
    let successCount = 0;
    let errorCount = 0;
    for (const example of goldenExamples) {
        try {
            const docRef = db.collection("training_data_golden_examples").doc();
            batch.set(docRef, example);
            successCount++;
        }
        catch (e) {
            logger.error("Error writing document: ", e);
            errorCount++;
        }
    }
    await batch.commit();
    const resultMessage = `Database seeding finished. Processed: ${goldenExamples.length}, Success: ${successCount}, Errored: ${errorCount}.`;
    logger.info(resultMessage);
    return { status: "success", message: resultMessage };
});
/**
 * This function exports training data from Firestore to a JSONL file in
 * Google Cloud Storage.
 */
exports.runExportNow = (0, https_1.onCall)(async (request) => {
    logger.info("runExportNow was called!");
    if (!request.auth) {
        // Throwing an HttpsError so that the client gets the error details.
        throw new https_1.HttpsError("unauthenticated", "The function must be called by an authenticated user.");
    }
    try {
        const snapshot = await db.collection("training_data_golden_examples").get();
        if (snapshot.empty) {
            logger.info("No documents found to export.");
            return { status: "no-data", message: "No documents found." };
        }
        // Vertex AI expects a specific JSONL format for fine-tuning.
        // The most common format for text generation is {"input_text": "...", "output_text": "..."}
        // We will explicitly map our Firestore data to this format to ensure correctness.
        const jsonlData = snapshot.docs
            .map((doc) => {
            const data = doc.data();
            // Ensure the fields exist before creating the string
            if (data.input_text && data.output_text) {
                return JSON.stringify({
                    input_text: data.input_text,
                    output_text: data.output_text,
                });
            }
            // Return null for invalid documents to filter them out later
            return null;
        }).filter((line) => line !== null).join("\n");
        const BUCKET_NAME = process.env.EXPORT_BUCKET;
        // Safety check for production environment
        if (!BUCKET_NAME) {
            logger.error("EXPORT_BUCKET environment variable not set. Cannot export.");
            throw new https_1.HttpsError("internal", "Server configuration is incomplete.");
        }
        const bucket = storage.bucket(BUCKET_NAME);
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const fileName = `training-exports/export-${timestamp}.jsonl`;
        const file = bucket.file(fileName);
        await file.save(jsonlData, {
            contentType: "application/jsonl",
        });
        const successMsg = `Successfully exported ${snapshot.size} records to ${fileName} in bucket ${BUCKET_NAME}.`;
        logger.info(successMsg);
        return { status: "success", message: successMsg, recordCount: snapshot.size };
    }
    catch (error) {
        logger.error("Error exporting data:", error);
        if (error instanceof https_1.HttpsError) {
            throw error;
        }
        throw new https_1.HttpsError("internal", "An unexpected error occurred during export.");
    }
});
//# sourceMappingURL=index.js.map