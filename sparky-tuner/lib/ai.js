"use strict";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateProjectFromPrompt = void 0;
const https_1 = require("firebase-functions/v2/https");
const v2_1 = require("firebase-functions/v2");
const vertexai_1 = require("@google-cloud/vertexai");
// Initialize Vertex AI
const project = process.env.GCLOUD_PROJECT || 'ai-play-learn-app';
const location = 'us-central1';
// Initialize the Vertex AI client with the correct class name
const vertexAI = new vertexai_1.VertexAI({
    project: project,
    location: location,
});
const model = 'gemini-1.5-flash-001';
const SYSTEM_PROMPT = `You are "Sparky", an expert pedagogical assistant for creating educational workshops and materials.
Your task is to take a user's idea and transform it into a structured project blueprint in JSON format.
The JSON output MUST be a single, valid JSON object and nothing else. Do not wrap it in markdown backticks.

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
const generativeModel = vertexAI.getGenerativeModel({
    model: model,
    systemInstruction: {
        role: 'system',
        parts: [{ text: SYSTEM_PROMPT }],
    },
    generationConfig: {
        maxOutputTokens: 8192,
        temperature: 0.7,
        topP: 0.95,
        // responseMimeType is not a standard property in this SDK's generationConfig
        // The prompt is sufficient to ask for JSON.
    },
});
exports.generateProjectFromPrompt = (0, https_1.onCall)({ cors: true }, async (request) => {
    if (!request.auth) {
        throw new https_1.HttpsError('unauthenticated', 'You must be logged in to use this feature.');
    }
    const userPrompt = request.data.prompt;
    if (!userPrompt || typeof userPrompt !== 'string' || userPrompt.trim().length === 0) {
        throw new https_1.HttpsError('invalid-argument', 'A valid prompt string is required.');
    }
    v2_1.logger.info(`Generating project for user ${request.auth.uid} with prompt: "${userPrompt}"`);
    try {
        const req = {
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        };
        const result = await generativeModel.generateContent(req);
        const response = result.response;
        const blueprint = response.candidates?.[0]?.content?.parts?.[0]?.text || '';
        v2_1.logger.info(`Successfully generated blueprint for user ${request.auth.uid}`);
        return { blueprint };
    }
    catch (error) {
        v2_1.logger.error(`Error generating project for user ${request.auth.uid}:`, error);
        throw new https_1.HttpsError('internal', 'An unexpected error occurred while generating the project.');
    }
});
//# sourceMappingURL=ai.js.map