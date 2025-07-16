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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.api = void 0;
const https_1 = require("firebase-functions/v2/https");
const https_2 = require("firebase-functions/v2/https");
const logger = __importStar(require("firebase-functions/logger"));
const admin = __importStar(require("firebase-admin"));
const cors_1 = __importDefault(require("cors"));
const storage_1 = require("firebase-admin/storage");
// Initialize Firebase Admin SDK
admin.initializeApp();
// CORS middleware to allow requests from your web app
const corsHandler = (0, cors_1.default)({ origin: true });
// Define all your business logic in onCall functions as before
const callableFunctions = {
    getAIProductIdea: (data, context) => {
        logger.info("getAIProductIdea called", { data, auth: context.auth });
        return { idea: "A fantastic printable product idea from the cloud!" };
    },
    generateAIMarketingContent: (data, context) => {
        logger.info("generateAIMarketingContent called", { data, auth: context.auth });
        return { content: { etsyTitle: "Great Title", etsyDescription: "Great Desc", etsyTags: ["a", "b"] } };
    },
    createAndOrchestrateProduct: (data, context) => {
        logger.info("createAndOrchestrateProduct called", { data, auth: context.auth });
        return { success: true, newTemplateId: `new_${Date.now()}`, newTemplateName: data.productData.etsyTitle };
    },
    getTemplates: async (data, context) => {
        logger.info("getTemplates called", { auth: context.auth });
        return [{ templateId: "1", name: "Firestore Template 1" }, { templateId: "2", name: "Firestore Template 2" }];
    },
    createTemplate: (data, context) => {
        logger.info("createTemplate called", { data, auth: context.auth });
        return { ...data.templateData, templateId: `tpl_${Date.now()}` };
    },
    updateTemplate: (data, context) => {
        logger.info("updateTemplate called", { data, auth: context.auth });
        return { ...data.updates, templateId: data.templateId };
    },
    archiveTemplate: (data, context) => {
        logger.info("archiveTemplate called", { data, auth: context.auth });
        return { success: true };
    },
    suggestEtsyTags: (data, context) => {
        logger.info("suggestEtsyTags called", { data, auth: context.auth });
        return ["suggested", "tags"];
    },
    refineEtsyContentAI: (data, context) => {
        logger.info("refineEtsyContentAI called", { data, auth: context.auth });
        return { etsyTitle: "Refined AI Title", etsyDescription: "Refined AI Desc", etsyTags: ["refined"] };
    },
    getAIMockupPrompts: (data, context) => {
        logger.info("getAIMockupPrompts called", { data, auth: context.auth });
        return ["Prompt 1", "Prompt 2"];
    },
    suggestEtsyPrice: (data, context) => {
        logger.info("suggestEtsyPrice called", { data, auth: context.auth });
        return { amount: 12.99, currency: "USD", analysisDate: new Date() };
    },
    syncWithEtsyApi: (data, context) => {
        logger.info("syncWithEtsyApi called", { data, auth: context.auth });
        return { success: true };
    },
    // Placeholder for the old fetch-based functions
    generate_initial_training_data: (data, context) => {
        logger.info("Legacy generate_initial_training_data called");
        return { status: "success", message: "Legacy DB Seeded" };
    },
    runExportNow: async (data, context) => {
        logger.info("Starting manual export of training data to Cloud Storage.");
        const firestore = admin.firestore();
        const bucket = (0, storage_1.getStorage)().bucket("vertex-bucket-sparky-firebase");
        const trainingDataQuery = firestore.collection("ai_training_data").where("is_for_training", "==", true);
        const snapshot = await trainingDataQuery.get();
        if (snapshot.empty) {
            logger.warn("No new training data found to export.");
            return { success: true, message: "No new training data to export." };
        }
        // Transform documents to JSONL format
        const jsonlData = snapshot.docs.map(doc => {
            const docData = doc.data();
            // Assuming a structure of { prompt: '...', completion: '...' }
            // You might need to adjust this based on your actual document structure
            const trainingEntry = {
                input_text: docData.prompt,
                output_text: docData.completion,
            };
            return JSON.stringify(trainingEntry);
        }).join("\n");
        const fileName = `training-exports/training_data_${new Date().toISOString()}.jsonl`;
        const file = bucket.file(fileName);
        await file.save(jsonlData, {
            metadata: { contentType: "application/jsonl" },
        });
        logger.info(`Successfully exported ${snapshot.size} documents to ${fileName}`);
        return { success: true, message: `Exported ${snapshot.size} documents to ${fileName}` };
    },
    helloSparky: (data, context) => {
        logger.info("Legacy helloSparky called");
        return { message: "Hello from Sparky via legacy endpoint!" };
    }
};
// --- Single onRequest Router Function ---
// This one function will handle all /api/** requests
exports.api = (0, https_1.onRequest)((request, response) => {
    corsHandler(request, response, async () => {
        // Extract the function name from the URL path, e.g., /api/getTemplates -> getTemplates
        const functionName = request.path.split("/").pop();
        // Handle base /api call gracefully
        if (!functionName) {
            response.status(200).send({ data: "API router is online." });
            return;
        }
        if (!functionName || !callableFunctions[functionName]) {
            logger.error(`Function ${functionName} not found.`);
            response.status(404).send({ error: "Function not found" });
            return;
        }
        try {
            // Manually construct a basic context. The SDK would normally populate this.
            const context = { auth: undefined };
            // Call the corresponding onCall logic
            const result = await callableFunctions[functionName](request.body.data, context);
            // Respond in the format expected by the `httpsCallable` client
            response.status(200).send({ data: result });
        }
        catch (err) {
            logger.error(`Error executing ${functionName}:`, err);
            if (err instanceof https_2.HttpsError) {
                response.status(err.httpErrorCode.status).send({ error: { message: err.message, code: err.code } });
            }
            else {
                response.status(500).send({ error: { message: "Internal Server Error" } });
            }
        }
    });
});
//# sourceMappingURL=index.js.map