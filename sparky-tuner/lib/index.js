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
exports.seedGoldenExamples = exports.markForTuning = exports.dailyDataCollector = void 0;
const scheduler_1 = require("firebase-functions/v2/scheduler");
const https_1 = require("firebase-functions/v2/https");
const admin = __importStar(require("firebase-admin"));
const storage_1 = require("@google-cloud/storage");
const readline = __importStar(require("readline"));
if (admin.apps.length === 0) {
    admin.initializeApp();
}
const db = admin.firestore();
const storage = new storage_1.Storage();
/**
 * A scheduled function that runs daily to export high-quality examples
 * from Firestore to a JSONL file in Google Cloud Storage for fine-tuning.
 */
exports.dailyDataCollector = (0, scheduler_1.onSchedule)("every 24 hours", async (event) => {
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
        const docsToUpdate = [];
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
    }
    catch (error) {
        console.error('Error exporting tuning data:', error);
        // For scheduled functions, it's better to log the error and return
        return;
    }
});
/**
 * A callable function to mark a project as a high-quality example for tuning.
 * This function would be called from the UI.
 */
exports.markForTuning = (0, https_1.onCall)(async (request) => {
    if (!request.auth) {
        throw new https_1.HttpsError('unauthenticated', 'The function must be called while authenticated.');
    }
    const { projectId, originalPrompt } = request.data;
    if (!projectId || !originalPrompt) {
        throw new https_1.HttpsError('invalid-argument', 'Missing projectId or originalPrompt.');
    }
    const projectRef = db.collection('projects').doc(projectId);
    const projectSnap = await projectRef.get();
    if (!projectSnap.exists) {
        throw new https_1.HttpsError('not-found', 'Project not found.');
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
exports.seedGoldenExamples = (0, https_1.onCall)({
    timeoutSeconds: 540,
    memory: '1GiB'
}, async (request) => {
    if (!request.auth) {
        throw new https_1.HttpsError('unauthenticated', 'The function must be called while authenticated.');
    }
    const BUCKET_NAME = 'vertex-bucket-sparky-firebase';
    const TRAINING_DATA_PATH = 'training_data.jsonl';
    const ADMIN_USER_ID = request.auth.uid;
    const ADMIN_USER_NAME = request.auth.token.name || 'Sparky Admin';
    console.log(`Starting seeding process for user ${ADMIN_USER_ID}`);
    const file = storage.bucket(BUCKET_NAME).file(TRAINING_DATA_PATH);
    const [exists] = await file.exists();
    if (!exists) {
        throw new https_1.HttpsError('not-found', `File not found in GCS: gs://${BUCKET_NAME}/${TRAINING_DATA_PATH}`);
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
        }
        catch (error) {
            console.error(`Error processing line ${lineCount}:`, error);
        }
    }
    await batch.commit();
    console.log(`Seeding complete. Processed ${lineCount} examples.`);
    return { success: true, message: `Successfully seeded ${lineCount} projects and templates.` };
});
//# sourceMappingURL=index.js.map