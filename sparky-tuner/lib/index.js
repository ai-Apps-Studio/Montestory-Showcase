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
exports.triggerVertexAIFineTune = exports.dailyDataCollector = exports.markForTuning = exports.seedGoldenExamples = exports.publishProduct = exports.updateActiveModelEndpoint = exports.grantAdminRole = void 0;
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
// --- Admin & Configuration Functions ---
/**
 * Grants admin role to a user by setting a custom claim.
 * Requires admin privileges.
 */
exports.grantAdminRole = (0, https_1.onCall)(async (request) => {
    assertIsAdmin(request);
    const { uid } = request.data;
    if (typeof uid !== 'string' || uid.length === 0) {
        throw new https_1.HttpsError('invalid-argument', 'A valid user UID string is required.');
    }
    try {
        await admin.auth().setCustomUserClaims(uid, { admin: true });
        v2_1.logger.info(`Admin role granted to user ${uid} by admin ${request.auth?.uid}`);
        return { success: true, message: `Successfully granted admin role to user ${uid}.` };
    }
    catch (error) {
        v2_1.logger.error(`Error granting admin role to ${uid}:`, error);
        throw new https_1.HttpsError("internal", "Failed to set custom user claims.");
    }
});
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
 * Publishes a project to external platforms like Etsy or TPT.
 * Requires admin privileges.
 */
exports.publishProduct = (0, https_1.onCall)(async (request) => {
    assertIsAdmin(request);
    const { projectId, platforms, title, description, price, imageUrls } = request.data;
    const results = {};
    if (!projectId || !platforms || !title || !description || price == null || !imageUrls) {
        throw new https_1.HttpsError('invalid-argument', 'Missing essential data for publication.');
    }
    v2_1.logger.info(`Admin ${request.auth?.uid} initiated publication for project ${projectId} to platforms: ${platforms.join(', ')}`);
    if (platforms.includes('etsy')) {
        try {
            // TODO: Implement actual Etsy API logic here.
            v2_1.logger.info(`Simulating Etsy publication for project ${projectId}`);
            results.etsy = { success: true, listingId: `etsy_placeholder_${Date.now()}` };
        }
        catch (error) {
            v2_1.logger.error(`Error publishing to Etsy for project ${projectId}:`, error);
            results.etsy = { success: false, error: error.message };
        }
    }
    if (platforms.includes('tpt')) {
        // TODO: Implement actual TPT API logic here.
        v2_1.logger.warn(`TPT publication for project ${projectId} is not yet implemented.`);
        results.tpt = { success: false, error: 'TPT API not implemented yet.' };
    }
    return { status: 'completed', results };
});
// --- AI Training Data & Seeding Functions ---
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
 * Marks a project's generated content to be included in the next training data export.
 */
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
            exported_to_gcs: false,
            markedAt: admin.firestore.FieldValue.serverTimestamp(),
        }, { merge: true });
        v2_1.logger.info(`Project ${projectId} marked for tuning by user ${request.auth.uid}.`);
        return { success: true, message: "Project successfully marked for tuning." };
    }
    catch (error) {
        v2_1.logger.error("Error marking project for tuning:", error);
        throw new https_1.HttpsError("internal", "Failed to mark project for tuning.");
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
        return;
    }
    let jsonlContent = "";
    const docsToUpdate = [];
    snapshot.forEach(doc => {
        const data = doc.data();
        const line = JSON.stringify({
            input_text: data.prompt,
            output_text: data.completion,
        });
        jsonlContent += line + "\n";
        docsToUpdate.push(doc.ref);
    });
    const date = new Date().toISOString().split('T')[0];
    const fileName = `training-export-${date}.jsonl`;
    const bucket = storage.bucket('vertex-bucket-sparky-firebase');
    const file = bucket.file(`training-data/${fileName}`);
    try {
        await file.save(jsonlContent, { contentType: 'application/jsonl' });
        v2_1.logger.info(`Successfully uploaded ${fileName} to Cloud Storage.`);
        const batch = db.batch();
        docsToUpdate.forEach(ref => {
            batch.update(ref, { exported_to_gcs: true });
        });
        await batch.commit();
        v2_1.logger.info(`Marked ${docsToUpdate.length} documents as exported.`);
    }
    catch (error) {
        v2_1.logger.error("Failed to upload training data or update documents:", error);
        return;
    }
});
/**
 * Triggered when a new training data file is uploaded to Cloud Storage.
 * This function should initiate the Vertex AI fine-tuning job.
 */
exports.triggerVertexAIFineTune = (0, storage_1.onObjectFinalized)({
    bucket: "vertex-bucket-sparky-firebase",
}, async (event) => {
    const filePath = event.data.name;
    if (!filePath.startsWith('training-data/')) {
        v2_1.logger.info(`File ${filePath} is not a training file, skipping tuning job.`);
        return;
    }
    v2_1.logger.info(`New training data file detected: ${filePath}. Initiating fine-tuning job.`);
    // TODO: Add logic to call Vertex AI SDK to start a new fine-tuning job
    // using the file at `gs://${event.data.bucket}/${filePath}`.
    // After starting the job, you might want to log the job ID.
    return;
});
//# sourceMappingURL=index.js.map