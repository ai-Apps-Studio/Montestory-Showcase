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
exports.createProject = exports.generateContent = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const vertexai_1 = require("@google-cloud/vertexai");
// Inițializăm Firebase Admin SDK o singură dată pentru a evita erorile.
if (admin.apps.length === 0) {
    admin.initializeApp();
}
const db = admin.firestore();
/**
 * O funcție apelabilă care generează conținut folosind Vertex AI.
 * Folosește dinamic un model antrenat dacă este specificat în setările aplicației,
 * altfel revine la modelul de bază Gemini.
 */
exports.generateContent = functions.https.onCall(async (data, context) => {
    // Asigurăm că utilizatorul este autentificat.
    if (!context.auth) {
        throw new functions.https.HttpsError("unauthenticated", "The function must be called while authenticated.");
    }
    const { prompt } = data;
    if (!prompt || typeof prompt !== 'string') {
        throw new functions.https.HttpsError("invalid-argument", "The function must be called with a 'prompt' string argument.");
    }
    try {
        // Inițializăm clientul Vertex AI.
        const vertex_ai = new vertexai_1.VertexAI({ project: process.env.GCLOUD_PROJECT, location: 'us-central1' });
        // --- LOGICA FLEXIBILĂ PENTRU MODEL ---
        // 1. Citim configurația din Firestore.
        const configRef = db.doc('config/app_settings');
        const configSnap = await configRef.get();
        const tunedModelEndpoint = configSnap.data()?.tunedModelEndpoint;
        // 2. Alegem modelul: cel antrenat dacă este disponibil, altfel cel de bază.
        const modelToUse = tunedModelEndpoint || 'gemini-1.5-flash-001';
        functions.logger.info(`Using model: ${modelToUse}`);
        // 3. Inițializăm modelul generativ cu ID-ul corect.
        const generativeModel = vertex_ai.getGenerativeModel({ model: modelToUse });
        const resp = await generativeModel.generateContent(prompt);
        const responseText = resp.response.candidates?.[0]?.content?.parts?.[0]?.text || '';
        if (!responseText) {
            // Se poate întâmpla dacă modelul nu returnează candidați sau răspunsul este blocat.
            throw new functions.https.HttpsError('not-found', 'The model did not return any content. The prompt may have been blocked.');
        }
        return { text: responseText };
    }
    catch (error) {
        functions.logger.error("Error calling Vertex AI:", error);
        // Evităm scurgerea detaliilor erorilor interne către client, cu excepția cazului în care este o HttpsError specifică.
        if (error instanceof functions.https.HttpsError) {
            throw error;
        }
        throw new functions.https.HttpsError("internal", "Failed to generate content from Vertex AI.");
    }
});
/**
 * O funcție apelabilă care primește un blueprint de proiect, îl salvează în Firestore,
 * și returnează documentul nou creat, inclusiv ID-ul său.
 */
exports.createProject = functions.https.onCall(async (data, context) => {
    // Asigurăm că utilizatorul este autentificat.
    if (!context.auth) {
        throw new functions.https.HttpsError("unauthenticated", "The function must be called while authenticated.");
    }
    const { blueprintText, originalPrompt } = data;
    if (!blueprintText || typeof blueprintText !== 'string' || !originalPrompt || typeof originalPrompt !== 'string') {
        throw new functions.https.HttpsError("invalid-argument", "The function must be called with 'blueprintText' and 'originalPrompt'.");
    }
    try {
        const blueprint = JSON.parse(blueprintText);
        const newProjectData = {
            ...blueprint,
            ownerId: context.auth.uid,
            originalPrompt: originalPrompt,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        };
        const projectRef = await db.collection('projects').add(newProjectData);
        // Returnăm datele complete ale proiectului, inclusiv noul ID.
        return { ...newProjectData, id: projectRef.id };
    }
    catch (error) {
        console.error("Error creating project in Firestore:", error);
        if (error instanceof SyntaxError) {
            throw new functions.https.HttpsError("invalid-argument", "The blueprint text was not valid JSON.");
        }
        throw new functions.https.HttpsError("internal", "Failed to create project.");
    }
});
//# sourceMappingURL=index.js.map