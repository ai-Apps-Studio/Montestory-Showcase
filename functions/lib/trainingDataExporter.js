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
exports.exportTrainingData = void 0;
/**
+ * @license
+ * SPDX-License-Identifier: Apache-2.0
+ */
+ +;
const https_1 = require("firebase-functions/v2/https");
+;
const admin = __importStar(require("firebase-admin"));
+;
const logger = __importStar(require("firebase-functions/logger"));
+ + +;
if (admin.apps.length === 0) {
    +admin.initializeApp();
    +;
}
+ +;
const db = admin.firestore();
+;
const storage = admin.storage();
+ + +;
exports.exportTrainingData = (0, https_1.onCall)(async (request) => {
    + +;
    if (request.auth?.token?.admin !== true) {
        +;
        throw new https_1.HttpsError(+"permission-denied", +"Must be an administrative user to trigger data export.", +);
        +;
    }
    + +logger.info("Admin-triggered training data export has started.");
    + +;
    const snapshot = await db.collection("training_data_golden_examples").get();
    +;
    if (snapshot.empty) {
        +logger.warn("No training data found to export.");
        +;
        return { status: "no-data", message: "No documents found to export." };
        +;
    }
    + +;
    const jsonlData = snapshot.docs
        + .map((doc) => JSON.stringify(doc.data()))
        + .join("\n");
    + +;
    const bucketName = process.env.GCLOUD_PROJECT + "_exports"; // Example bucket name
    +;
    const bucket = storage.bucket(bucketName);
    +;
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    +;
    const fileName = `training-exports/export-${timestamp}.jsonl`;
    +;
    const file = bucket.file(fileName);
    + +await file.save(jsonlData, { contentType: "application/jsonl" });
    + +;
    const successMsg = `Successfully exported ${snapshot.size} records to gs://${bucketName}/${fileName}.`;
    +logger.info(successMsg);
    +;
    return { status: "success", message: successMsg };
    +;
});
//# sourceMappingURL=trainingDataExporter.js.map