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
exports.updateActiveModelEndpoint = exports.triggerVertexAIFineTune = exports.markForTuning = void 0;
const admin = __importStar(require("firebase-admin"));
const v2_1 = require("firebase-functions/v2");
const https_1 = require("firebase-functions/v2/https");
const storage_1 = require("firebase-functions/v2/storage");
admin.initializeApp();
const db = admin.firestore();
/**
 * Marks a project in Firestore as suitable for inclusion in AI training data.
 * This is intended to be called from the WorkshopEditor in the frontend.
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
/**
 * A storage-triggered function that could start a Vertex AI fine-tuning job
 * when a new training data file is uploaded.
 */
exports.triggerVertexAIFineTune = (0, storage_1.onObjectFinalized)({
    bucket: "ai-play-learn-app.appspot.com", // Assumes default bucket
}, async (event) => {
    v2_1.logger.info(`New training data file detected: ${event.data.name}`);
    // Placeholder for Vertex AI fine-tuning job logic
    // This could trigger the fine-tuning function from Faza 3 of the plan.
    return;
});
/**
 * Updates the active AI model endpoint in the app's configuration.
 * Requires admin privileges.
 */
exports.updateActiveModelEndpoint = (0, https_1.onCall)(async (request) => {
    // 1. Check for admin privileges
    // Note: For this to work, you must set a custom claim 'admin: true' on the user's token.
    if (!request.auth?.token.admin) {
        v2_1.logger.warn(`Non-admin user ${request.auth?.uid} attempted to update model endpoint.`);
        throw new https_1.HttpsError("permission-denied", "Must be an admin to call this function.");
    }
    const { newEndpoint } = request.data;
    // 2. Validate the input
    if (!newEndpoint || typeof newEndpoint !== 'string' || !newEndpoint.startsWith('projects/')) {
        throw new https_1.HttpsError('invalid-argument', 'A valid model endpoint string is required.');
    }
    try {
        // 3. Update the configuration document in Firestore
        const configRef = db.collection('app_config').doc('settings');
        await configRef.set({
            tunedModelEndpoint: newEndpoint,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedBy: request.auth.uid,
        }, { merge: true });
        v2_1.logger.info(`Active model endpoint updated to ${newEndpoint} by admin ${request.auth.uid}`);
        return { success: true, message: "Model endpoint updated successfully!" };
    }
    catch (error) {
        v2_1.logger.error("Error updating model endpoint in Firestore:", error);
        throw new https_1.HttpsError("internal", "Failed to update model endpoint configuration.");
    }
});
//# sourceMappingURL=index.js.map