/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';
import { getStorage, connectStorageEmulator } from 'firebase/storage';

// !!! IMPORTANT: Replace with your actual Firebase project configuration from the Firebase console
const firebaseConfig = {
  apiKey: "AIzaSyCI2rSrUrbzzpoJ16wH6wDlkohzWwo2iqc",
  authDomain: "ai-play-learn-app.firebaseapp.com",
  projectId: "ai-play-learn-app",
  storageBucket: "ai-play-learn-app.firebasestorage.app",
  messagingSenderId: "173830137578",
  appId: "1:173830137578:web:f1c7316ead9ae3c81fd993"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app, "us-central1"); // Specify region
export const storage = getStorage(app);

// This is the KEY: Vite exposes its dev status in `import.meta.env.DEV`
if (import.meta.env.DEV) {
  console.log("DEV mode: Connecting to Firebase Emulators");
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  connectFunctionsEmulator(functions, '127.0.0.1', 5001);
  connectStorageEmulator(storage, '127.0.0.1', 9199);
}