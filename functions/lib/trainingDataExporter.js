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
exports.exportTrainingData = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const db = admin.firestore();
const storage = admin.storage();
exports.exportTrainingData = functions.https.onCall(async (data, context) => {
    // Ensure the user is an admin to call this function
    if (!context.auth || context.auth.token.admin !== true) {
        throw new functions.https.HttpsError("permission-denied", "Must be an administrative user to trigger data export.");
    }
    const bucketName = process.env.GCLOUD_PROJECT + ".appspot.com";
    const bucket = storage.bucket(bucketName);
    const timestamp = new Date().toISOString().replace(/:/g, "-");
    try {
        const snapshot = await db.collection("ai_training_data").get();
        if (snapshot.empty) {
            return { message: "No training data found to export." };
        }
        const allExamples = snapshot.docs.map((doc) => {
            const docData = doc.data();
            const example = {
                input_text: docData.prompt,
                output_text: docData.completion,
            };
            return JSON.stringify(example);
        });
        // Shuffle and split the data
        allExamples.sort(() => 0.5 - Math.random());
        const validationSplit = 0.2;
        const validationSize = Math.floor(allExamples.length * validationSplit);
        const validationSet = allExamples.slice(0, validationSize);
        const trainingSet = allExamples.slice(validationSize);
        const trainingFileName = `ai-tuning-data/training_data_${timestamp}.jsonl`;
        const validationFileName = `ai-tuning-data/validation_data_${timestamp}.jsonl`;
        // Upload to Cloud Storage
        await bucket.file(trainingFileName).save(trainingSet.join("\n"));
        await bucket.file(validationFileName).save(validationSet.join("\n"));
        const trainingPath = `gs://${bucketName}/${trainingFileName}`;
        const validationPath = `gs://${bucketName}/${validationFileName}`;
        return { success: true, trainingPath, validationPath, trainingCount: trainingSet.length, validationCount: validationSet.length };
    }
    catch (error) {
        console.error("Error exporting training data:", error);
        throw new functions.https.HttpsError("internal", "Failed to export training data.", error);
    }
});
//# sourceMappingURL=trainingDataExporter.js.map