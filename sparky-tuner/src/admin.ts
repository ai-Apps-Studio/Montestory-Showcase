/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { logger } from 'firebase-functions/v2';
import * as admin from 'firebase-admin';

/**
 * Grants admin role to a user by setting a custom claim.
 * This is a callable function that requires the caller to be an admin.
 *
 * @param {object} data - The data sent from the client.
 * @param {string} data.uid - The UID of the user to grant admin privileges.
 * @returns {Promise<{success: boolean, message: string}>} A success message.
 */
export const grantAdminRole = onCall<{uid: string}>(async (request) => {
  // Step 1: Essential security check
  // Verify that the user calling the function is already an admin.
  if (request.auth?.token?.admin !== true) {
    logger.warn(`Non-admin user ${request.auth?.uid} attempted to grant admin role.`);
    throw new HttpsError(
      'permission-denied',
      'Only an administrator can grant admin privileges.'
    );
  }

  // Step 2: Validate the input data
  const { uid } = request.data;
  if (typeof uid !== 'string' || uid.length === 0) {
    throw new HttpsError(
      'invalid-argument',
      'The function must be called with a valid "uid" argument.'
    );
  }

  try {
    // Step 3: Set the custom claim for the target user
    await admin.auth().setCustomUserClaims(uid, { admin: true });
    const successMsg = `Successfully granted admin role to user ${uid}.`;
    logger.info(`${successMsg} (granted by admin ${request.auth?.uid})`);
    return { success: true, message: successMsg };
  } catch (error) {
    logger.error(`Error setting custom claims for UID ${uid}:`, error);
    throw new HttpsError('internal', 'An internal error occurred while setting the role.');
  }
});