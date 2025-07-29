"use strict";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.revokeAdminRole = exports.grantAdminRole = void 0;
const https_1 = require("firebase-functions/v2/https");
const v2_1 = require("firebase-functions/v2");
const admin = __importStar(require("firebase-admin"));
/**
 * Grants admin role to a user by setting a custom claim.
 * This is a callable function that requires the caller to be an admin.
 *
 * @param {object} data - The data sent from the client.
 * @param {string} data.uid - The UID of the user to grant admin privileges.
 * @returns {Promise<{success: boolean, message: string}>} A success message.
 */
exports.grantAdminRole = (0, https_1.onCall)({ cors: true }, async (request) => {
    // Step 1: Essential security check
    // Verify that the user calling the function is already an admin.
    if (request.auth?.token?.isAdmin !== true) {
        v2_1.logger.warn(`Non-admin user ${request.auth?.uid} attempted to grant admin role.`);
        throw new https_1.HttpsError('permission-denied', 'Only an administrator can grant admin privileges.');
    }
    // Step 2: Validate the input data
    const { uid } = request.data;
    if (typeof uid !== 'string' || uid.length === 0) {
        throw new https_1.HttpsError('invalid-argument', 'The function must be called with a valid "uid" argument.');
    }
    try {
        // Step 3: Set the custom claim for the target user
        await admin.auth().setCustomUserClaims(uid, { isAdmin: true });
        const successMsg = `Successfully granted admin role to user ${uid}.`;
        v2_1.logger.info(`${successMsg} (granted by admin ${request.auth?.uid})`);
        return { success: true, message: successMsg };
    }
    catch (error) {
        v2_1.logger.error(`Error setting custom claims for UID ${uid}:`, error);
        throw new https_1.HttpsError('internal', 'An internal error occurred while setting the role.');
    }
});
/**
 * A callable function to revoke a user's admin privileges.
 * This function is restricted to admin users.
 */
exports.revokeAdminRole = (0, https_1.onCall)({ cors: true }, async (request) => {
    // 1. Security Check: Ensure the user is an admin.
    if (request.auth?.token.isAdmin !== true) {
        throw new https_1.HttpsError('permission-denied', 'You must be an admin to perform this action.');
    }
    // 2. Validate input
    const uid = request.data.uid;
    if (typeof uid !== 'string' || uid.length === 0) {
        throw new https_1.HttpsError('invalid-argument', 'The function must be called with a "uid" argument.');
    }
    // Prevent an admin from revoking their own role
    if (request.auth.uid === uid) {
        throw new https_1.HttpsError('failed-precondition', 'Admins cannot revoke their own privileges.');
    }
    try {
        // 3. Set custom claim to false (or null to remove)
        await admin.auth().setCustomUserClaims(uid, { isAdmin: false });
        v2_1.logger.info(`Admin role revoked for user: ${uid} by admin: ${request.auth.uid}`);
        return { success: true, message: `Success! User ${uid} is no longer an admin.` };
    }
    catch (error) {
        v2_1.logger.error(`Error revoking admin role for ${uid}:`, error);
        throw new https_1.HttpsError('internal', 'An unexpected error occurred while revoking the role.');
    }
});
//# sourceMappingURL=admin.js.map