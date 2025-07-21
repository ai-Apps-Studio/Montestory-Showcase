/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * This is a secure, one-time script to grant a user administrator privileges
 * by setting a custom claim on their Firebase Authentication token.
 */
const admin = require('firebase-admin');

// --- CONFIGURATION ---
// 1. Download your service account key from Firebase Console > Project Settings > Service accounts
//    and save it in your project root as `service-account-key.json`.
//    IMPORTANT: Your .gitignore file is already configured to keep this file private.
const serviceAccount = require('../service-account-key.json');

// 2. Find the UID of the user you want to make an admin from the Firebase Console > Authentication tab.
const UID_TO_MAKE_ADMIN = '8xAPV6tNUEbdt8lqX1di0xh8Gwi1';
// --- END CONFIGURATION ---

if (UID_TO_MAKE_ADMIN.startsWith('REPLACE_WITH')) {
  console.error("\nERROR: Please open 'scripts/setAdmin.cjs' and replace 'REPLACE_WITH_THE_USER_UID' with a real user UID.\n");
  process.exit(1);
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

admin.auth().setCustomUserClaims(UID_TO_MAKE_ADMIN, { admin: true })
  .then(() => {
    console.log(`\n✅ Success! Custom claim 'admin: true' was set for user: ${UID_TO_MAKE_ADMIN}`);
    console.log('\nIMPORTANT: The user must log out and log back in for the new permissions to take effect.\n');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Error setting custom claim:', error.message);
    process.exit(1);
  });