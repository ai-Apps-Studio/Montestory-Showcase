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
exports.exportTrainingDataToGCS = exportTrainingDataToGCS;
const admin = __importStar(require("firebase-admin"));
const storage_1 = require("firebase-admin/storage");
/**
 * Queries the 'ai_training_data' collection in Firestore, transforms the documents
 * into the conversational JSONL format required by Vertex AI, splits them into
 * training and validation sets, and uploads them to Google Cloud Storage.
 */
async function exportTrainingDataToGCS() {
    console.log("Starting the export of training data to GCS...");
    const db = admin.firestore();
    const bucket = (0, storage_1.getStorage)().bucket("ai-play-learn-app.firebasestorage.app");
    // Query for documents that are marked for training but not yet exported.
    const snapshot = await db
        .collection("ai_training_data")
        .where("is_for_training", "==", true)
        .where("exported_to_gcs", "==", false)
        .get();
    if (snapshot.empty) {
        console.log("No new documents to export. Process finished.");
        return { message: "No new documents to export.", documentsProcessed: 0 };
    }
    console.log(`Found ${snapshot.docs.length} documents to process.`);
    const allExamples = [];
    const docRefsToUpdate = [];
    snapshot.docs.forEach((doc) => {
        const data = doc.data();
        // Ensure the document has the required fields
        const prompt = data.prompt || data.prompt_original;
        const completion = data.completion || data.generated_content;
        if (!prompt || !completion) {
            console.warn(`Skipping document ${doc.id} due to missing fields.`);
            return;
        }
        // Construct the conversational format
        const conversationalExample = {
            contents: [
                {
                    role: "user",
                    parts: [{ text: prompt }],
                },
                {
                    role: "model",
                    parts: [{ text: completion }],
                },
            ],
        };
        allExamples.push(JSON.stringify(conversationalExample));
        docRefsToUpdate.push(doc.ref);
    });
    // Split data: 80% for training, 20% for validation
    const validationSize = Math.floor(allExamples.length * 0.2);
    const validationData = allExamples.slice(0, validationSize);
    const trainingData = allExamples.slice(validationSize);
    console.log(`Splitting data: ${trainingData.length} for training, ${validationData.length} for validation.`);
    // Upload to Google Cloud Storage
    await bucket.file("ai-tuning-data/training_data.jsonl").save(trainingData.join("\n"));
    console.log("Successfully uploaded training_data.jsonl");
    if (validationData.length > 0) {
        await bucket.file("ai-tuning-data/validation_data.jsonl").save(validationData.join("\n"));
        console.log("Successfully uploaded validation_data.jsonl");
    }
    // Mark documents as exported in a batch
    const batch = db.batch();
    docRefsToUpdate.forEach((ref) => {
        batch.update(ref, { exported_to_gcs: true });
    });
    await batch.commit();
    console.log(`Successfully marked ${docRefsToUpdate.length} documents as exported.`);
    const result = {
        message: "Export completed successfully.",
        documentsProcessed: docRefsToUpdate.length,
        trainingSetSize: trainingData.length,
        validationSetSize: validationData.length,
    };
    console.log(result);
    return result;
}
//# sourceMappingURL=export.js.map