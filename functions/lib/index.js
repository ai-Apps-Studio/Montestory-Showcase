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
exports.createWorkspace = exports.createProject = void 0;
const admin = __importStar(require("firebase-admin"));
const https_1 = require("firebase-functions/v2/https");
admin.initializeApp();
const db = admin.firestore();
exports.createProject = (0, https_1.onCall)(async (request) => {
    // 1. Authentication Check
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "The function must be called while authenticated.");
    }
    const userId = request.auth.uid;
    // 2. Data Validation
    const { blueprintText, originalPrompt, workspaceId } = request.data;
    if (!blueprintText ||
        typeof blueprintText !== "string" ||
        !workspaceId ||
        typeof workspaceId !== "string") {
        throw new https_1.HttpsError("invalid-argument", "The function must be called with blueprintText and workspaceId.");
    }
    // 3. Parse Blueprint and Create Project Data
    let blueprintData;
    try {
        // The client sends a JSON string, we parse it here.
        blueprintData = JSON.parse(blueprintText);
    }
    catch (e) {
        throw new https_1.HttpsError("invalid-argument", "The blueprintText is not valid JSON.");
    }
    const newProjectRef = db
        .collection("workspaces")
        .doc(workspaceId)
        .collection("projects")
        .doc();
    const projectData = {
        id: newProjectRef.id,
        title: blueprintData.title || "Untitled Project",
        creationDate: admin.firestore.FieldValue.serverTimestamp(),
        updatedDate: admin.firestore.FieldValue.serverTimestamp(),
        status: "draft",
        productType: "workshopKit", // Default or could be derived from blueprint
        configData: blueprintData.config || {},
        generatedData: blueprintData,
        originalPrompt: originalPrompt || "",
        userId: userId,
        workspaceId: workspaceId,
    };
    // 4. Save to Firestore
    await newProjectRef.set(projectData);
    // 5. Return the full project data to the client
    return projectData;
});
exports.createWorkspace = (0, https_1.onCall)(async (request) => {
    // 1. Authentication Check
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "The function must be called while authenticated.");
    }
    const userId = request.auth.uid;
    // 2. Data Validation
    const { name } = request.data;
    if (!name || typeof name !== "string" || name.length < 3) {
        throw new https_1.HttpsError("invalid-argument", "The function must be called with a 'name' of at least 3 characters.");
    }
    // 3. Create documents in a batch for atomicity
    const batch = db.batch();
    // Workspace document
    const workspaceRef = db.collection("workspaces").doc();
    const workspaceData = {
        id: workspaceRef.id,
        name: name,
        ownerId: userId,
        memberIds: [userId],
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    batch.set(workspaceRef, workspaceData);
    // 4. Commit the batch
    await batch.commit();
    // 5. Return the new workspace data
    return workspaceData;
});
//# sourceMappingURL=index.js.map