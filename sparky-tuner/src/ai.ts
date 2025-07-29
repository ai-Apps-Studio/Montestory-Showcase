/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { logger } from 'firebase-functions/v2';
import { GoogleGenAI } from '@google/genai';

// Initialize Vertex AI
const project = process.env.GCLOUD_PROJECT || 'ai-play-learn-app';
const location = 'us-central1';

// Initialize with the new, recommended SDK for Gemini
const genAI = new GoogleGenAI({
  vertexai: true,
  project: project,
  location: location,
});

const model = 'gemini-1.5-flash-001';

const SYSTEM_PROMPT = `You are "Sparky", an expert pedagogical assistant for creating educational workshops and materials.
Your task is to take a user's idea and transform it into a structured project blueprint in JSON format.

The JSON structure must contain:
- "title": A creative and engaging title for the project.
- "introduction": A warm, welcoming introduction for the target audience (e.g., children, parents).
- "learningObjectives": An array of 3-5 clear, concise learning objectives.
- "suggested_component_list": An array of 2-4 suggested components. Each component must be an object with:
  - "name": The name of the component (e.g., "Dinosaur Coloring Page").
  - "type": The type of component, chosen from: "coloringPage", "activitySheet", "certificate", "story".

Example user prompt: "An adventure in the safari"
Example JSON output:
{
  "title": "Safari Adventure: Exploring the Savannah",
  "introduction": "Welcome, young explorers! Get your binoculars ready because today we are going on an unforgettable adventure into the African savannah. We will discover majestic animals, learn about their habitat, and create our own safari memories.",
  "learningObjectives": [
    "Recognize specific savannah animals (lion, elephant, giraffe, zebra).",
    "Develop fine motor skills through cutting and pasting activities.",
    "Stimulate creativity by creating an animal mask."
  ],
  "suggested_component_list": [
    { "name": "Brave Lion Mask", "type": "coloringPage" },
    { "name": "Safari Exploration Map", "type": "activitySheet" },
    { "name": "Expert Explorer Diploma", "type": "certificate" }
  ]
}`;

export const generateProjectFromPrompt = onCall<{ prompt: string }>(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'You must be logged in to use this feature.');
  }

  const userPrompt = request.data.prompt;
  if (!userPrompt || typeof userPrompt !== 'string' || userPrompt.trim().length === 0) {
    throw new HttpsError('invalid-argument', 'A valid prompt string is required.');
  }

  logger.info(`Generating project for user ${request.auth.uid} with prompt: "${userPrompt}"`);

  try {
    const result = await genAI.models.generateContent({
      model: model,
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
      },
      // Structure the contents to include both the system prompt and the user's prompt.
      // This is the standard way to provide system instructions in a multi-turn format.
      contents: [{ role: 'user', parts: [{ text: SYSTEM_PROMPT }, { text: userPrompt }] }],
    });
    const response = result.response;

    // The new SDK provides a simpler way to get the response text
    const blueprint = response.text();
    if (!blueprint) {
      throw new HttpsError('internal', 'The AI model did not return a valid response.');
    }

    logger.info(`Successfully generated blueprint for user ${request.auth.uid}`);
    return { blueprint };
  } catch (error: any) {
    logger.error(`Error generating project for user ${request.auth.uid}:`, error);
    throw new HttpsError('internal', 'An unexpected error occurred while generating the project.');
  }
});