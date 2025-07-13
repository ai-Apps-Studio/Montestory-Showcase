import * as admin from "firebase-admin";
import * as functions from "firebase-functions";
import { exportTrainingDataToGCS } from "./export";

// Initialize Firebase Admin SDK
admin.initializeApp();

/**
 * A proxy function to call Vertex AI.
 * This seems to be your existing function for interacting with the AI model.
 */
export const vertexAiProxy = functions.https.onCall(async (data, context) => {
  // Your logic for calling Vertex AI from askSparky should go here.
  // Example:
  // if (!context.auth) {
  //   throw new functions.https.HttpsError('unauthenticated', 'The function must be called while authenticated.');
  // }
  // const prompt = data.prompt;
  // ... call Vertex AI ...
  console.log("vertexAiProxy was called.");
  return { text: "Response from vertexAiProxy." };
});

/**
 * The new function to export training data.
 * This is exposed as an HTTP callable function.
 */
export const runTrainingDataExport = functions.https.onCall(async (data, context) => {
  // Optional: Add authentication check to ensure only admins can run this.
  // if (!context.auth || !context.auth.token.admin) {
  //   throw new functions.https.HttpsError('permission-denied', 'Must be an administrative user to run this function.');
  // }
  console.log("runTrainingDataExport triggered.");
  return await exportTrainingDataToGCS();
});

// --- Placeholders for your other functions to prevent deletion ---
// If you still need these, fill in their logic. Otherwise, you can remove them.
export const createCheckoutSession = functions.https.onCall(async (data, context) => { console.log("createCheckoutSession called"); return { sessionId: "placeholder_session_id" }; });
export const checkUserLimits = functions.https.onCall(async (data, context) => { console.log("checkUserLimits called"); return { withinLimits: true }; });
export const stripeWebhook = functions.https.onRequest(async (req, res) => { console.log("stripeWebhook called"); res.status(200).send("OK"); });