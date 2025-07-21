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
exports.duplicateProject = exports.updateProjectTitle = exports.deleteProject = exports.createProject = exports.generateContent = exports.revokeAllUserSessions = void 0;
// Using v2 SDK for better type safety and modern features
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
const https_1 = require("firebase-functions/v2/https");
const v2_1 = require("firebase-functions/v2");
const vertexai_1 = require("@google-cloud/vertexai");
const admin = __importStar(require("firebase-admin"));
// Initialize Firebase Admin SDK and Firestore
(0, app_1.initializeApp)();
const db = (0, firestore_1.getFirestore)();
/**
 * A helper function to ensure the user is authenticated and return their auth data.
 * Throws an HttpsError if the user is not authenticated.
 * @param request The request object from the client.
 * @returns The authenticated user's data.
 */
function getValidatedAuth(request) {
    if (!request.auth) {
        v2_1.logger.warn("Unauthenticated user attempted to call a protected function.");
        throw new https_1.HttpsError("unauthenticated", "The function must be called while authenticated.");
    }
    return request.auth;
}
/**
 * A callable function that revokes all refresh tokens for the calling user.
 * This effectively signs the user out of all devices. The user's current
 * session (ID token) will remain valid until it expires (up to 1 hour).
 */
exports.revokeAllUserSessions = (0, https_1.onCall)(async (request) => {
    const auth = getValidatedAuth(request);
    const uid = auth.uid;
    try {
        // Revoke all refresh tokens for the user.
        await admin.auth().revokeRefreshTokens(uid);
        v2_1.logger.info(`Successfully revoked all sessions for user: ${uid}`);
        return { success: true, message: "All sessions have been successfully revoked." };
    }
    catch (error) {
        v2_1.logger.error(`Failed to revoke sessions for user: ${uid}`, error);
        throw new https_1.HttpsError("internal", "Unable to revoke sessions. Please try again later.");
    }
});
/**
 * Generates content using Vertex AI, dynamically selecting a fine-tuned model if available.
 */
exports.generateContent = (0, https_1.onCall)(async (request) => {
    getValidatedAuth(request);
    const { prompt } = request.data;
    if (!prompt || typeof prompt !== "string") {
        throw new https_1.HttpsError("invalid-argument", "The function must be called with a 'prompt' string argument.");
    }
    try {
        const vertexAI = new vertexai_1.VertexAI({ project: process.env.GCLOUD_PROJECT, location: "us-central1" });
        const configRef = db.doc("config/app_settings");
        const configSnap = await configRef.get();
        const tunedModelEndpoint = configSnap.data()?.tunedModelEndpoint;
        const modelToUse = tunedModelEndpoint || "gemini-1.5-flash-001";
        v2_1.logger.info(`Using model: ${modelToUse}`);
        const generativeModel = vertexAI.getGenerativeModel({ model: modelToUse });
        const resp = await generativeModel.generateContent(prompt);
        const responseText = resp.response.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (!responseText) {
            throw new https_1.HttpsError("not-found", "The model did not return any content. The prompt may have been blocked.");
        }
        return { text: responseText };
    }
    catch (error) {
        v2_1.logger.error("Error calling Vertex AI:", error);
        if (error instanceof https_1.HttpsError)
            throw error;
        throw new https_1.HttpsError("internal", "Failed to generate content from Vertex AI.");
    }
});
/**
 * Creates a new project from a blueprint and saves it to Firestore.
 */
exports.createProject = (0, https_1.onCall)(async (request) => {
    const auth = getValidatedAuth(request);
    const { blueprintText, originalPrompt } = request.data;
    if (!blueprintText || !originalPrompt) {
        throw new https_1.HttpsError("invalid-argument", "The function must be called with 'blueprintText' and 'originalPrompt'.");
    }
    try {
        const blueprint = JSON.parse(blueprintText);
        const projectsQuery = db.collection("projects").where("ownerId", "==", auth.uid);
        const userProjectsSnap = await projectsQuery.get();
        const newOrder = userProjectsSnap.size;
        const newProjectData = {
            ...blueprint,
            ownerId: auth.uid,
            originalPrompt,
            createdAt: firestore_1.FieldValue.serverTimestamp(),
            order: newOrder,
        };
        const projectRef = await db.collection("projects").add(newProjectData);
        return { ...newProjectData, id: projectRef.id };
    }
    catch (error) {
        v2_1.logger.error("Error creating project in Firestore:", error);
        if (error instanceof SyntaxError) {
            throw new https_1.HttpsError("invalid-argument", "The blueprint text was not valid JSON.");
        }
        throw new https_1.HttpsError("internal", "Failed to create project.");
    }
});
/**
 * Securely deletes a user's project after verifying ownership.
 */
exports.deleteProject = (0, https_1.onCall)(async (request) => {
    const auth = getValidatedAuth(request);
    const { projectId } = request.data;
    if (!projectId) {
        throw new https_1.HttpsError("invalid-argument", "The function must be called with a 'projectId'.");
    }
    const projectRef = db.collection("projects").doc(projectId);
    try {
        const doc = await projectRef.get();
        if (!doc.exists) {
            throw new https_1.HttpsError("not-found", "Project not found.");
        }
        if (doc.data()?.ownerId !== auth.uid) {
            throw new https_1.HttpsError("permission-denied", "You do not have permission to delete this project.");
        }
        await projectRef.delete();
        return { success: true, message: "Project deleted successfully." };
    }
    catch (error) {
        v2_1.logger.error("Error deleting project:", error);
        if (error instanceof https_1.HttpsError)
            throw error;
        throw new https_1.HttpsError("internal", "Failed to delete project.");
    }
});
/**
 * Securely updates a project's title after verifying ownership.
 */
exports.updateProjectTitle = (0, https_1.onCall)(async (request) => {
    const auth = getValidatedAuth(request);
    const { projectId, newTitle } = request.data;
    if (!projectId || !newTitle) {
        throw new https_1.HttpsError("invalid-argument", "The function must be called with a 'projectId' and 'newTitle'.");
    }
    const projectRef = db.collection("projects").doc(projectId);
    try {
        const doc = await projectRef.get();
        if (!doc.exists) {
            throw new https_1.HttpsError("not-found", "Project not found.");
        }
        if (doc.data()?.ownerId !== auth.uid) {
            throw new https_1.HttpsError("permission-denied", "You do not have permission to edit this project.");
        }
        await projectRef.update({ guideTitle: newTitle });
        return { success: true, message: "Project title updated successfully." };
    }
    catch (error) {
        v2_1.logger.error("Error updating project title:", error);
        if (error instanceof https_1.HttpsError)
            throw error;
        throw new https_1.HttpsError("internal", "Failed to update project title.");
    }
});
/**
 * Securely duplicates a user's project after verifying ownership.
 */
exports.duplicateProject = (0, https_1.onCall)(async (request) => {
    const auth = getValidatedAuth(request);
    const { projectId } = request.data;
    if (!projectId) {
        throw new https_1.HttpsError("invalid-argument", "The function must be called with a 'projectId'.");
    }
    const projectRef = db.collection("projects").doc(projectId);
    try {
        const originalDoc = await projectRef.get();
        if (!originalDoc.exists) {
            throw new https_1.HttpsError("not-found", "Project to duplicate not found.");
        }
        const originalData = originalDoc.data();
        if (originalData?.ownerId !== auth.uid) {
            throw new https_1.HttpsError("permission-denied", "You do not have permission to duplicate this project.");
        }
        const projectsQuery = db.collection("projects").where("ownerId", "==", auth.uid).orderBy("order", "desc").limit(1);
        const lastProjectSnap = await projectsQuery.get();
        const lastOrder = lastProjectSnap.docs[0]?.data().order ?? -1;
        const newProjectData = {
            ...originalData,
            guideTitle: `${originalData?.guideTitle || "Untitled"} (Copy)`,
            createdAt: firestore_1.FieldValue.serverTimestamp(),
            order: lastOrder + 1,
        };
        const newProjectRef = await db.collection("projects").add(newProjectData);
        return { ...newProjectData, id: newProjectRef.id };
    }
    catch (error) {
        v2_1.logger.error("Error duplicating project:", error);
        if (error instanceof https_1.HttpsError)
            throw error;
        throw new https_1.HttpsError("internal", "Failed to duplicate project.");
    }
});
//# sourceMappingURL=index.js.map