/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { seedGoldenExamples, dailyDataCollector } from "./admin";

admin.initializeApp();

// Export the functions for deployment
export { seedGoldenExamples, dailyDataCollector };

/**
 * A secure, authenticated HTTPS endpoint to generate content using the Gemini API.
 */
export const generateContent = functions.https.onCall(async (request) => {
  // 1. Authentication Check
  if (!request.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "The function must be called while authenticated.",
    );
  }

  // 2. Safely get the API key inside the function
  const geminiApiKey = functions.config().vertexai?.api_key;
  if (!geminiApiKey) {
    console.error("FATAL: Vertex AI API key is not configured. Run 'firebase functions:config:set vertexai.api_key=\"YOUR_API_KEY\"'");
    throw new functions.https.HttpsError("internal", "The server is missing a required configuration.");
  }
  
  const prompt = request.data.prompt;
  if (!prompt || typeof prompt !== "string" || prompt.length === 0) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "The function must be called with a valid 'prompt' argument.",
    );
  }

  // 3. Call the Gemini API
  console.log(`User ${request.auth.uid} requested content for prompt: "${prompt}"`);
  console.log(`Using API Key: ${geminiApiKey ? "Loaded" : "Not Found"}`);

  // For now, return a mock response.
  return {
    data: [
      { id: "1", imageUrl: "https://via.placeholder.com/150", userLabel: "Generated Image 1" },
      { id: "2", imageUrl: "https://via.placeholder.com/150", userLabel: "Generated Image 2" },
    ],
  };
});
