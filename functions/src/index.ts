/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";

/**
 * A simple callable function to test the frontend-backend connection.
 * It receives a prompt and returns a confirmation message.
 */
export const askSparkySimple = onCall((request) => {
  // For now, we are not checking auth to keep the test simple.
  const prompt = request.data.prompt;
  logger.info(`Received prompt for askSparkySimple: "${prompt}"`, { structuredData: true });

  if (!prompt || typeof prompt !== "string") {
    logger.error("Function called without a valid 'prompt' argument.");
    throw new HttpsError(
      "invalid-argument",
      "The function must be called with a 'prompt' string argument."
    );
  }

  const responseText = `I am a real backend function! I received your prompt: "${prompt}". Next, I'll be connected to the Gemini API.`;

  return { text: responseText };
});