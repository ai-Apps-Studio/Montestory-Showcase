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
exports.askSparkySimple = void 0;
const https_1 = require("firebase-functions/v2/https");
const logger = __importStar(require("firebase-functions/logger"));
const aiplatform_1 = require("@google-cloud/aiplatform");
// Inițializarea Vertex AI. SDK-ul va folosi automat ID-ul proiectului
// și locația din mediul în care rulează funcția.
const vertex_ai = new aiplatform_1.VertexAI({
    project: process.env.GCLOUD_PROJECT,
    location: "us-central1",
});
// Numele modelului de utilizat, conform planului strategic.
// Asigurați-vă că acest model este disponibil în proiectul dumneavoastră Vertex AI.
const model = "gemini-2.5-flash";
const generativeModel = vertex_ai.getGenerativeModel({
    model: model,
    generationConfig: {
        maxOutputTokens: 2048,
        temperature: 0.5, // Un echilibru bun între creativitate și consecvență
        topP: 0.95,
    },
});
/**
 * O funcție apelabilă care primește un prompt și returnează un răspuns real de la Gemini.
 */
exports.askSparkySimple = (0, https_1.onCall)(async (request) => {
    // 1. Verificarea Autentificării
    if (!request.auth) {
        logger.error("Funcție apelată de un utilizator neautentificat.");
        throw new https_1.HttpsError("unauthenticated", "Trebuie să fiți autentificat pentru a apela această funcție.");
    }
    // 2. Validarea Datelor de Intrare
    const userPrompt = request.data.prompt;
    const projectContext = request.data.projectContext;
    logger.info(`Prompt primit de la utilizatorul ${request.auth.uid}: "${userPrompt}"`, { structuredData: true, projectContext });
    if (!userPrompt || typeof userPrompt !== "string") {
        logger.error("Funcție apelată fără un argument 'prompt' valid.");
        throw new https_1.HttpsError("invalid-argument", "Funcția trebuie apelată cu un argument 'prompt' de tip string.");
    }
    // 3. Construirea Prompt-ului Final cu Context
    const finalPrompt = `
    You are Sparky, a helpful AI assistant for creating educational materials.
    The user is working on a specific project. Use the following context to inform your response.

    Project Context:
    - Title: ${projectContext?.title || 'Untitled Project'}
    - Description: ${projectContext?.description || 'No description provided.'}

    ---

    User's Request:
    ${userPrompt}
  `;
    // 4. Apelarea API-ului Gemini
    try {
        const resp = await generativeModel.generateContent(finalPrompt);
        const contentResponse = resp.response;
        if (!contentResponse?.candidates?.[0]?.content?.parts?.[0]?.text) {
            logger.error("Răspunsul de la API-ul Gemini este invalid sau gol.", { response: contentResponse });
            throw new https_1.HttpsError("internal", "Modelul AI nu a furnizat un răspuns valid.");
        }
        const responseText = contentResponse.candidates[0].content.parts[0].text;
        logger.info(`Răspuns generat cu succes pentru utilizatorul ${request.auth.uid}.`);
        return { text: responseText };
    }
    catch (error) {
        logger.error("Eroare la apelarea API-ului Gemini:", error);
        throw new https_1.HttpsError("internal", "A apărut o eroare la comunicarea cu modelul AI.");
    }
});
//# sourceMappingURL=index.js.map