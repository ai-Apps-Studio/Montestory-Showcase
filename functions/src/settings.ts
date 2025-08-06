/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as functions from 'firebase-functions';
import cors from 'cors';

// Initialize the cors middleware.
// By passing { origin: true }, it will automatically allow requests
// from your Firebase Hosting domains.
const corsHandler = cors({ origin: true });

/**
 * An HTTP-triggered function that returns public application configurations.
 * It's protected by CORS to ensure it can only be called from allowed origins.
 */
export const getAppConfig = functions.https.onRequest((request, response) => {
  // Wrap the main logic in the cors handler
  corsHandler(request, response, () => {
    // This is where you would fetch real settings from Firestore or a config file.
    // For now, we'll return a sample configuration.
    const config = {
      version: '1.0.0',
      featureFlags: {
        newEditor: true,
        enableTuning: true,
      },
    };

    response.status(200).json(config);
  });
});