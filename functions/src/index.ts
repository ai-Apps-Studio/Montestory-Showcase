/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();

// It's highly recommended to set your Gemini API key as an environment variable
// using the Firebase CLI:
// firebase functions:config:set gemini.key="YOUR_API_KEY"
const geminiApiKey = functions.config().gemini.key;

/**
 * A secure, authenticated HTTPS endpoint to generate content using the Gemini API.
 */
export const generateContent = functions.https.onCall(async (data, context) => {
  // 1. Authentication Check: Ensure the user is authenticated.
  // The onCall trigger automatically verifies the Firebase Auth ID token.
  // If the token is invalid or missing, the function will throw an error.
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "The function must be called while authenticated.",
    );
  }

  const prompt = data.prompt;
  if (!prompt || typeof prompt !== "string" || prompt.length === 0) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "The function must be called with a valid 'prompt' argument.",
    );
  }

  // 2. Call the Gemini API (or any external service)
  // This is a placeholder for the actual API call.
  console.log(`User ${context.auth.uid} requested content for prompt: "${prompt}"`);
  console.log(`Using API Key: ${geminiApiKey ? "Loaded" : "Not Found"}`);

  // Example: const response = await fetch(`https://api.gemini.com/v1/...`, { ... });
  // const responseData = await response.json();

  // 3. Return the result to the client.
  // This is a mocked response for demonstration.
  const mockData = Array.from({ length: 10 }, (_, i) => ({
    id: `item-${i}`,
    imageUrl: `https://picsum.photos/seed/${prompt.replace(/\s/g, "")}${i}/200/300`,
    userLabel: `${prompt} #${i + 1}`,
  }));

  return { data: mockData };
});