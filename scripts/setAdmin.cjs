/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Script securizat pentru a acorda privilegii de administrator unui utilizator
 * prin setarea unui "custom claim" pe token-ul său de autentificare Firebase.
 *
 * Utilizare din folderul rădăcină al proiectului:
 *   node scripts/setAdmin.cjs email_utilizator@exemplu.com
 */
const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

// --- CONFIGURATION ---
// Calea către cheia de serviciu, relativă la folderul rădăcină al proiectului.
const serviceAccountKeyPath = path.resolve(__dirname, '../serviceAccountKey.json');
// --- END CONFIGURATION ---

async function main() {
  // 1. Verifică dacă există cheia de serviciu
  if (!fs.existsSync(serviceAccountKeyPath)) {
    console.error(`\n❌ EROARE: Fișierul cheie de serviciu nu a fost găsit la calea: ${serviceAccountKeyPath}`);
    console.error('   > Asigură-te că ai descărcat cheia din Firebase Console și ai salvat-o ca `serviceAccountKey.json` în rădăcina proiectului.\n');
    process.exit(1);
  }

  const serviceAccount = require(serviceAccountKeyPath);

  // 2. Preia email-ul din argumentele liniei de comandă
  const userEmail = process.argv[2];

  if (!userEmail) {
    console.error('\n❌ EROARE: Te rog specifică email-ul utilizatorului ca argument.');
    console.error('   > Exemplu: node scripts/setAdmin.cjs tu@exemplu.com\n');
    process.exit(1);
  }

  // 3. Inițializează Firebase Admin SDK
  console.log('Se inițializează Firebase Admin SDK...');
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });

  // 4. Setează rolul de admin
  try {
    console.log(`Se caută utilizatorul: ${userEmail}...`);
    const user = await admin.auth().getUserByEmail(userEmail);

    console.log(`Utilizator găsit. UID: ${user.uid}. Se setează rolul de admin...`);
    await admin.auth().setCustomUserClaims(user.uid, { admin: true });

    console.log(`\n✅ SUCCES! Rolul 'admin: true' a fost setat pentru ${userEmail}.`);
    console.log('\nIMPORTANT: Utilizatorul trebuie să se delogheze și să se logheze din nou pentru ca modificarea să aibă efect.\n');
  } catch (error) {
    console.error(`\n❌ EROARE la setarea rolului pentru ${userEmail}:`, error.message);
    if (error.code === 'auth/user-not-found') {
        console.error('   > Verifică dacă adresa de email este corectă și dacă utilizatorul există în Firebase Authentication.');
    }
    process.exit(1);
  }
}

main().then(() => {
    process.exit(0);
}).catch(() => {
    process.exit(1);
});
