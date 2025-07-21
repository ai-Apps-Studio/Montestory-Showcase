"use strict";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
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
exports.triggerVertexAIFineTune = exports.markForTuning = exports.dailyDataCollector = exports.seedGoldenExamples = exports.updateActiveModelEndpoint = void 0;
const admin = __importStar(require("firebase-admin"));
const v2_1 = require("firebase-functions/v2");
const https_1 = require("firebase-functions/v2/https");
const storage_1 = require("firebase-functions/v2/storage");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const storage_2 = require("firebase-admin/storage");
admin.initializeApp();
const db = admin.firestore();
const storage = (0, storage_2.getStorage)();
// --- Helper function to check for Admin privileges ---
function assertIsAdmin(request) {
    if (!request.auth?.token.admin) {
        v2_1.logger.warn(`Non-admin user ${request.auth?.uid} attempted a privileged action.`);
        throw new https_1.HttpsError("permission-denied", "This function requires administrator privileges.");
    }
}
/**
 * Updates the active AI model endpoint in the app's configuration.
 * Requires admin privileges.
 */
exports.updateActiveModelEndpoint = (0, https_1.onCall)(async (request) => {
    assertIsAdmin(request);
    const { newEndpoint } = request.data;
    if (!newEndpoint || typeof newEndpoint !== 'string' || !newEndpoint.startsWith('projects/')) {
        throw new https_1.HttpsError('invalid-argument', 'A valid model endpoint string is required.');
    }
    try {
        const configRef = db.collection('config').doc('app_settings');
        await configRef.set({
            tunedModelEndpoint: newEndpoint,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedBy: request.auth?.uid,
        }, { merge: true });
        v2_1.logger.info(`Active model endpoint updated to ${newEndpoint} by admin ${request.auth?.uid}`);
        return { success: true, message: "Model endpoint updated successfully!" };
    }
    catch (error) {
        v2_1.logger.error("Error updating model endpoint in Firestore:", error);
        throw new https_1.HttpsError("internal", "Failed to update model endpoint configuration.");
    }
});
/**
 * Seeds the database with "golden examples" from a training file.
 * This function reads a .jsonl file from Cloud Storage and creates
 * corresponding projects and templates in Firestore.
 * Requires admin privileges.
 */
exports.seedGoldenExamples = (0, https_1.onCall)(async (request) => {
    assertIsAdmin(request);
    const { filePath } = request.data; // e.g., 'training_data.jsonl'
    const adminId = request.auth?.uid;
    if (!filePath) {
        throw new https_1.HttpsError('invalid-argument', 'A file path in Cloud Storage must be provided.');
    }
    v2_1.logger.info(`Starting golden example seeding from ${filePath} by admin ${adminId}.`);
    const bucket = storage.bucket('vertex-bucket-sparky-firebase');
    const file = bucket.file(filePath);
    try {
        const [exists] = await file.exists();
        if (!exists) {
            throw new https_1.HttpsError('not-found', `The file ${filePath} does not exist in the default bucket.`);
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
        v2_1.logger.info(successMsg);
        return { success: true, message: successMsg };
    }
    catch (error) {
        v2_1.logger.error(`Error during seeding process at line ${error instanceof SyntaxError ? 'unknown (JSON parse error)' : 'unknown'}:`, error);
        throw new https_1.HttpsError('internal', 'An error occurred during the seeding process. Check logs.');
    }
});
/**
 * A scheduled function that runs daily to collect new training data,
 * format it as JSONL, and upload it to Cloud Storage for fine-tuning.
 */
exports.dailyDataCollector = (0, scheduler_1.onSchedule)("every 24 hours", async () => {
    v2_1.logger.info("Starting daily data collection for AI training.");
    const trainingDataQuery = db.collection("ai_training_data")
        .where("is_for_training", "==", true)
        .where("exported_to_gcs", "==", false);
    const snapshot = await trainingDataQuery.get();
    if (snapshot.empty) {
        v2_1.logger.info("No new training data to collect today.");
        // Scheduled functions should not return a value.
        return;
    }
    let jsonlContent = "";
    const docsToUpdate = [];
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
        v2_1.logger.info(`Successfully uploaded ${fileName} to Cloud Storage.`);
        // After successful upload, mark documents as exported
        const batch = db.batch();
        docsToUpdate.forEach(ref => {
            batch.update(ref, { exported_to_gcs: true });
        });
        await batch.commit();
        v2_1.logger.info(`Marked ${docsToUpdate.length} documents as exported.`);
    }
    catch (error) {
        v2_1.logger.error("Failed to upload training data or update documents:", error);
        // The error is logged, no need to return anything.
        return;
    }
});
// --- Existing Functions ---
exports.markForTuning = (0, https_1.onCall)(async (request) => {
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "The function must be called while authenticated.");
    }
    const { projectId, originalPrompt } = request.data;
    if (!projectId || !originalPrompt) {
        throw new https_1.HttpsError("invalid-argument", "Missing 'projectId' or 'originalPrompt'.");
    }
    try {
        const trainingDocRef = db.collection("ai_training_data").doc(projectId);
        await trainingDocRef.set({
            prompt: originalPrompt,
            is_for_training: true,
            exported_to_gcs: false, // Add this flag for the collector
            markedAt: admin.firestore.FieldValue.serverTimestamp(),
        }, { merge: true });
        v2_1.logger.info(`Project ${projectId} marked for tuning.`);
        return { success: true, message: "Project successfully marked for tuning." };
    }
    catch (error) {
        v2_1.logger.error("Error marking project for tuning:", error);
        throw new https_1.HttpsError("internal", "Failed to mark project for tuning.");
    }
});
exports.triggerVertexAIFineTune = (0, storage_1.onObjectFinalized)({
    bucket: "vertex-bucket-sparky-firebase",
}, async (event) => {
    v2_1.logger.info(`New training data file detected: ${event.data.name}`);
    // Placeholder for Vertex AI fine-tuning job logic
    return;
});
//# sourceMappingURL=index.js.map