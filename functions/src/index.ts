/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { VertexAI } from "@google-cloud/aiplatform";

// Inițializarea Vertex AI. SDK-ul va folosi automat ID-ul proiectului
// și locația din mediul în care rulează funcția.
const vertex_ai = new VertexAI({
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
export const askSparkySimple = onCall(async (request) => {
  // 1. Verificarea Autentificării
  if (!request.auth) {
    logger.error("Funcție apelată de un utilizator neautentificat.");
    throw new HttpsError(
      "unauthenticated",
      "Trebuie să fiți autentificat pentru a apela această funcție."
    );
  }

  // 2. Validarea Datelor de Intrare
  const userPrompt = request.data.prompt;
  const projectContext = request.data.projectContext;
  logger.info(`Prompt primit de la utilizatorul ${request.auth.uid}: "${userPrompt}"`, { structuredData: true, projectContext });

  if (!userPrompt || typeof userPrompt !== "string") {
    logger.error("Funcție apelată fără un argument 'prompt' valid.");
    throw new HttpsError(
      "invalid-argument",
      "Funcția trebuie apelată cu un argument 'prompt' de tip string."
    );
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
      throw new HttpsError("internal", "Modelul AI nu a furnizat un răspuns valid.");
    }

    const responseText = contentResponse.candidates[0].content.parts[0].text;
    logger.info(`Răspuns generat cu succes pentru utilizatorul ${request.auth.uid}.`);
    return { text: responseText };
  } catch (error) {
    logger.error("Eroare la apelarea API-ului Gemini:", error);
    throw new HttpsError("internal", "A apărut o eroare la comunicarea cu modelul AI.");
  }
});
