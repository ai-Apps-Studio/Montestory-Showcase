/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

/**
 * O funcție apelabilă (callable) pentru a acorda privilegii de administrator unui utilizator.
 *
 * Această funcție trebuie apelată cu un obiect `data` care conține `uid`.
 * Doar un utilizator autentificat care are deja un custom claim `admin: true` poate apela cu succes această funcție.
 *
 * @param {object} data - Obiectul trimis de client.
 * @param {string} data.uid - UID-ul utilizatorului căruia i se vor acorda privilegiile.
 * @param {functions.https.CallableContext} context - Contextul de autentificare al funcției.
 * @returns {Promise<{message: string}>} Un mesaj de succes.
 */
export const grantAdminRole = functions.https.onCall(async (data, context) => {
  // Pas 1: Verificare de securitate esențială
  // Verificăm dacă utilizatorul care apelează funcția este deja un administrator.
  if (context.auth?.token?.admin !== true) {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Doar un administrator poate acorda privilegii de administrator.'
    );
  }

  // Pas 2: Validarea datelor de intrare
  const uid = data.uid;
  if (typeof uid !== 'string' || uid.length === 0) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'Funcția trebuie apelată cu un argument "uid" valid.'
    );
  }

  try {
    // Pas 3: Setarea custom claim-ului pentru utilizatorul țintă
    await admin.auth().setCustomUserClaims(uid, { admin: true });
    return { message: `Succes! Utilizatorul cu UID ${uid} a fost promovat la rolul de administrator.` };
  } catch (error) {
    console.error('Eroare la setarea custom claims:', error);
    throw new functions.https.HttpsError('internal', 'A apărut o eroare internă la setarea rolului.');
  }
});

