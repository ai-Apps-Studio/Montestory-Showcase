/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { VertexAI } from "@google-cloud/vertexai";

// Initialize Vertex AI. The SDK will automatically use the project ID
// and location from the function's running environment.
const vertexAI = new VertexAI({
  project: process.env.GCLOUD_PROJECT,
  location: "us-central1",
});

// A standard, available model name.
const model = "gemini-1.5-flash-001";

const generativeModel = vertexAI.getGenerativeModel({
  model: model,
  generationConfig: {
    maxOutputTokens: 2048,
    temperature: 0.9,
    topP: 1,
  },
});

export const askSparkySimple = onCall(async (request) => {
  // 1. Authentication and authorization
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "The function must be called while authenticated.");
  }

  // 2. Input validation
  const prompt = request.data.prompt;
  const projectContext = request.data.projectContext;
  if (!prompt || typeof prompt !== "string") {
    throw new HttpsError("invalid-argument", "The 'prompt' argument is required and must be a string.");
  }

  // 3. Build the final prompt with context
  let finalPrompt = prompt;
  if (projectContext && projectContext.title) {
    finalPrompt = `Project: ${projectContext.title}\nDescription: ${projectContext.description || 'N/A'}\n\nUser Request: ${prompt}`;
  }

  // 4. Call the Gemini API
  try {
    const result = await generativeModel.generateContent(finalPrompt);
    const response = result.response;

    if (!response.candidates?.[0]?.content?.parts?.[0]?.text) {
      logger.error("The Gemini API response is invalid or empty.", { response });
      throw new HttpsError("internal", "The AI model did not provide a valid response.");
    }

    const tokenCount = response.usageMetadata?.totalTokenCount || 0;
    const responseText = response.candidates[0].content.parts[0].text;
    logger.info(`Response successfully generated for user ${request.auth.uid}. Tokens used: ${tokenCount}`);
    return { text: responseText, tokenCount: tokenCount };
  } catch (error) {
    logger.error("Error calling the Gemini API:", error);
    throw new HttpsError("internal", "An error occurred while communicating with the AI model.");
  }
});
