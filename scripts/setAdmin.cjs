/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const admin = require('firebase-admin');

// --- CONFIGURARE ---
// 1. Descărcați cheia de cont de serviciu din Firebase Console > Project Settings > Service accounts
// Salvați-o în rădăcina proiectului ca `service-account-key.json`.
const serviceAccount = require('../service-account-key.json');

// 2. UID-ul utilizatorului căruia doriți să-i acordați drepturi de admin
const USER_UID_TO_MAKE_ADMIN = '8xAPV6tNUEbdt8lqX1di0xh8Gwi1'; // UID-ul dumneavoastră
// --- SFÂRȘIT CONFIGURARE ---

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

async function grantAdminRole() {
  try {
    console.log(`Setăm drepturile de administrator pentru utilizatorul cu UID: ${USER_UID_TO_MAKE_ADMIN}...`);

    // Aici setăm "custom claim"-ul.
    await admin.auth().setCustomUserClaims(USER_UID_TO_MAKE_ADMIN, { admin: true });

    // Verificăm pentru a ne asigura că a funcționat
    const user = await admin.auth().getUser(USER_UID_TO_MAKE_ADMIN);
    console.log(`\n✅ Succes! Utilizatorul ${user.email} (UID: ${user.uid}) are acum drepturi depline de administrator.`);
    console.log('La următoarea autentificare, token-ul său va conține:', user.customClaims);
  } catch (error) {
    console.error('❌ Eroare la acordarea drepturilor de administrator:', error.message);
  }
}

grantAdminRole().then(() => process.exit());