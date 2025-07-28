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
exports.getAppConfig = exports.updateAppConfig = exports.generateProjectFromPrompt = void 0;
const https_1 = require("firebase-functions/v2/https");
const logger = __importStar(require("firebase-functions/logger"));
// The high-level, user-friendly Vertex AI SDK
const vertexai_1 = require("@google-cloud/vertexai");
const params_1 = require("firebase-functions/params");
const admin = __importStar(require("firebase-admin"));
if (admin.apps.length === 0) {
    admin.initializeApp();
}
const db = admin.firestore();
// This will now serve as a fallback if the Firestore config is not available.
const defaultTunedModelName = (0, params_1.defineString)("TUNED_MODEL_NAME");
/**
 * Fetches the current tuned model name from Firestore config.
 * Falls back to the environment variable if not found.
 */
async function getTunedModelName() {
    try {
        const configDoc = await db.collection("app_config").doc("settings").get();
        if (configDoc.exists && configDoc.data()?.tunedModelName) {
            logger.info("Using tuned model from Firestore config.");
            return configDoc.data()?.tunedModelName;
        }
    }
    catch (error) {
        logger.warn("Could not fetch tuned model from Firestore, falling back to default.", error);
    }
    logger.info("Using default tuned model from environment variables.");
    return defaultTunedModelName.value();
}
/**
 * Initializes the Vertex AI client and model.
 * It's structured this way to lazy-initialize on first use.
 */
let generativeModel; // Using 'any' to simplify GenerativeModel type
async function getGenerativeModel() {
    if (!generativeModel) {
        // These are automatically set in the Cloud Functions runtime environment.
        const project = process.env.GCLOUD_PROJECT;
        const location = process.env.GCLOUD_LOCATION;
        if (!project || !location) {
            throw new https_1.HttpsError("failed-precondition", "The GCLOUD_PROJECT and GCLOUD_LOCATION environment variables are not set.");
        }
        const vertex_ai = new vertexai_1.VertexAI({ project, location });
        const modelName = await getTunedModelName();
        generativeModel = vertex_ai.getGenerativeModel({
            model: modelName,
        });
    }
    return generativeModel;
}
/**
 * Checks if the calling user has an 'admin' role.
 * @param {string} uid The user's ID.
 * @returns {Promise<boolean>} True if the user is an admin.
 */
async function isAdmin(uid) {
    const user = await admin.auth().getUser(uid);
    return user.customClaims?.admin === true;
}
exports.generateProjectFromPrompt = (0, https_1.onCall)(async (request) => {
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "The function must be called while authenticated.");
    }
    const prompt = request.data.prompt;
    if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
        throw new https_1.HttpsError("invalid-argument", "The function must be called with a non-empty 'prompt' argument.");
    }
    logger.info(`Generating project for user ${request.auth.uid} with prompt: "${prompt}" using tuned model.`);
    const model = await getGenerativeModel();
    const aiPrompt = `
You are an AI assistant for "Sparky Studio", a platform for creating educational digital products.
Based on the user's prompt, generate a basic project structure.

User Prompt: "${prompt}"

Your task is to generate a JSON object with the following structure:
{
  "title": "A creative and concise title for the project based on the user's prompt.",
  "productType": "A suggested product type. For now, default to 'workshopKit'.",
  "components": []
}

- The 'title' should be engaging.
- The 'productType' should be 'workshopKit' for now.
- The 'components' array should be empty for now. The frontend will handle adding components.
- Respond ONLY with the valid JSON object. Do not include markdown fences or any other text.
    `;
    try {
        const result = await model.generateContent(aiPrompt);
        const response = await result.response;
        const text = response.candidates[0].content.parts[0].text;
        if (!text) {
            throw new Error("AI response was empty.");
        }
        const generatedData = JSON.parse(text);
        const newProject = {
            id: `proj_gen_${Date.now()}`,
            title: generatedData.title || "Untitled Project",
            ...generatedData,
        };
        logger.info("Successfully generated project structure:", newProject);
        return newProject;
    }
    catch (error) {
        logger.error("Error generating project with Vertex AI tuned model:", error);
        throw new https_1.HttpsError("internal", "Failed to generate project using AI. Please try again.", error);
    }
});
/**
 * Allows an admin to update application settings, such as the tuned model name.
 */
exports.updateAppConfig = (0, https_1.onCall)(async (request) => {
    if (!request.auth || !(await isAdmin(request.auth.uid))) {
        throw new https_1.HttpsError("permission-denied", "This function can only be called by an administrator.");
    }
    const { tunedModelName } = request.data;
    if (!tunedModelName || typeof tunedModelName !== "string") {
        throw new https_1.HttpsError("invalid-argument", "A valid 'tunedModelName' string must be provided.");
    }
    try {
        const configRef = db.collection("app_config").doc("settings");
        await configRef.set({ tunedModelName }, { merge: true });
        logger.info(`App config updated by admin ${request.auth.uid}. New model: ${tunedModelName}`);
        // Invalidate the cached model so the next call uses the new one
        generativeModel = null;
        return { success: true, message: "Configuration updated successfully." };
    }
    catch (error) {
        logger.error("Failed to update app config:", error);
        throw new https_1.HttpsError("internal", "Could not update application configuration.");
    }
});
/**
 * Allows an admin to retrieve the current application settings.
 */
exports.getAppConfig = (0, https_1.onCall)(async (request) => {
    if (!request.auth || !(await isAdmin(request.auth.uid))) {
        throw new https_1.HttpsError("permission-denied", "This function can only be called by an administrator.");
    }
    try {
        const tunedModelName = await getTunedModelName();
        return { tunedModelName };
    }
    catch (error) {
        logger.error("Failed to retrieve app config:", error);
        throw new https_1.HttpsError("internal", "Could not retrieve application configuration.");
    }
});
//# sourceMappingURL=generators.js.map