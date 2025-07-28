/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as functions from "firebase-functions";
import express from "express";
import cors from "cors";

// This approach uses two separate Express apps for clarity,
// one for each function, ensuring CORS is handled correctly for both.

// --- App for getAppConfig ---
const getApp = express();
getApp.use(cors({ origin: true })); // Allows requests from your web app
getApp.get("/", (req: express.Request, res: express.Response) => {
  // In a real implementation, you would read this from a secure source
  const config = {
    tunedModelName: "projects/your-project-id/locations/us-central1/models/your-model-id",
  };
  res.status(200).send(config);
});

export const getAppConfig = functions.https.onRequest(getApp);


// --- App for updateAppConfig ---
const updateApp = express();
updateApp.use(cors({ origin: true })); // Allows requests from your web app
updateApp.post("/", async (req: express.Request, res: express.Response) => {
  // IMPORTANT: Add authentication and authorization checks here!
  // Only admins should be able to call this function.
  // Example:
  /*
  const idToken = req.get('Authorization')?.split('Bearer ')[1];
  if (!idToken) {
    res.status(401).send('Unauthorized');
    return;
  }
  const decodedToken = await admin.auth().verifyIdToken(idToken);
  if (!decodedToken.isAdmin) {
    res.status(403).send('Forbidden');
    return;
  }
  */

  console.log("Received settings to update:", req.body);
  // Add logic here to save settings to Firestore or another service.
  res.status(200).send({ message: "Settings updated successfully" });
});

export const updateAppConfig = functions.https.onRequest(updateApp);
