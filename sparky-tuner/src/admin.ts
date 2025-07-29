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
  if (request.auth?.token?.isAdmin !== true) {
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
    await admin.auth().setCustomUserClaims(uid, { isAdmin: true });
    const successMsg = `Successfully granted admin role to user ${uid}.`;
    logger.info(`${successMsg} (granted by admin ${request.auth?.uid})`);
    return { success: true, message: successMsg };
  } catch (error) {
    logger.error(`Error setting custom claims for UID ${uid}:`, error);
    throw new HttpsError('internal', 'An internal error occurred while setting the role.');
  }
});

/**
 * A callable function to revoke a user's admin privileges.
 * This function is restricted to admin users.
 */
export const revokeAdminRole = onCall<{uid: string}>(async (request) => {
  // 1. Security Check: Ensure the user is an admin.
  if (request.auth?.token.isAdmin !== true) {
    throw new HttpsError('permission-denied', 'You must be an admin to perform this action.');
  }

  // 2. Validate input
  const uid = request.data.uid;
  if (typeof uid !== 'string' || uid.length === 0) {
    throw new HttpsError('invalid-argument', 'The function must be called with a "uid" argument.');
  }

  // Prevent an admin from revoking their own role
  if (request.auth.uid === uid) {
    throw new HttpsError('failed-precondition', 'Admins cannot revoke their own privileges.');
  }

  try {
    // 3. Set custom claim to false (or null to remove)
    await admin.auth().setCustomUserClaims(uid, { isAdmin: false });
    logger.info(`Admin role revoked for user: ${uid} by admin: ${request.auth.uid}`);
    return { success: true, message: `Success! User ${uid} is no longer an admin.` };
  } catch (error: any) {
    logger.error(`Error revoking admin role for ${uid}:`, error);
    throw new HttpsError('internal', 'An unexpected error occurred while revoking the role.');
  }
});
