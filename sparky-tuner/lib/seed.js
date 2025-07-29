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
exports.seedGoldenExamples = void 0;
const https_1 = require("firebase-functions/v2/https");
const v2_1 = require("firebase-functions/v2");
const admin = __importStar(require("firebase-admin"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
if (admin.apps.length === 0) {
    admin.initializeApp();
}
/**
 * A callable function to seed the database with "golden examples".
 * This function is restricted to admin users. It reads from a bundled
 * `training_data.jsonl` file and creates project documents in the
 * admin's primary workspace.
 */
exports.seedGoldenExamples = (0, https_1.onCall)({ cors: true }, async (request) => {
    // 1. Security Check: Ensure the user is an admin.
    if (request.auth?.token.isAdmin !== true) {
        throw new https_1.HttpsError('permission-denied', 'You must be an admin to perform this action.');
    }
    const ADMIN_WORKSPACE_ID = process.env.ADMIN_WORKSPACE_ID;
    if (!ADMIN_WORKSPACE_ID) {
        v2_1.logger.error('ADMIN_WORKSPACE_ID environment variable not set.');
        throw new https_1.HttpsError('internal', 'Server configuration is incomplete. Please set ADMIN_WORKSPACE_ID.');
    }
    v2_1.logger.info(`Seeding started by admin: ${request.auth.uid}`);
    const db = admin.firestore();
    try {
        // The file is at the project root. When deployed, __dirname is inside 'sparky-tuner/lib'.
        // We need to go up two levels to reach the project root.
        // Note: This requires the deploy process to include files from the root.
        const filePath = path.join(__dirname, '..', '..', 'training_data.jsonl');
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        const lines = fileContent.split('\n').filter(line => line.trim() !== '');
        const projectsRef = db.collection('workspaces').doc(ADMIN_WORKSPACE_ID).collection('projects');
        const batch = db.batch();
        for (const line of lines) {
            const lineObject = JSON.parse(line);
            // Find the 'model' part in the contents array
            const modelPart = lineObject.contents.find((c) => c.role === 'model');
            if (!modelPart?.parts?.[0]?.text) {
                v2_1.logger.warn('Skipping malformed line in training_data.jsonl:', line);
                continue;
            }
            const projectBlueprint = JSON.parse(modelPart.parts[0].text);
            // Normalize title from the varied field names in the source file
            const title = projectBlueprint.title || projectBlueprint.guideTitle || projectBlueprint.storyTitle || 'Untitled Seeded Project';
            const newProjectRef = projectsRef.doc();
            batch.set(newProjectRef, {
                ...projectBlueprint,
                name: title, // Use the normalized title for the name field for compatibility
                title: title, // Ensure the title field is set consistently
                createdDate: admin.firestore.FieldValue.serverTimestamp(),
                modifiedDate: admin.firestore.FieldValue.serverTimestamp(),
                isArchived: false,
            });
        }
        await batch.commit();
        const message = `Seeding complete. Successfully added ${lines.length} projects.`;
        v2_1.logger.info(message);
        return { status: 'success', message };
    }
    catch (error) {
        v2_1.logger.error('An error occurred during the seeding process:', { error: error.message, stack: error.stack });
        throw new https_1.HttpsError('internal', 'Failed to seed golden examples. Check logs for details.');
    }
});
//# sourceMappingURL=seed.js.map