/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';
import { getStorage, connectStorageEmulator } from 'firebase/storage';

// IMPORTANT: Replace with your actual Firebase project configuration
// You can find this in your Firebase project settings.
const firebaseConfig = {
  apiKey: "AIzaSyCI2rSrUrbzzpoJ16wH6wDlkohzWwo2iqc",
  authDomain: "ai-play-learn-app.firebaseapp.com",
  projectId: "ai-play-learn-app",
  storageBucket: "ai-play-learn-app.firebasestorage.app",
  messagingSenderId: "173830137578",
  appId: "1:173830137578:web:f1c7316ead9ae3c81fd993"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const functions = getFunctions(app);
const storage = getStorage(app);

// This logic ensures we connect to the correct services in each environment
const isStudioPreview = !!import.meta.env.FIREBASE_STUDIO_PREVIEW_URL;

if (import.meta.env.DEV && !isStudioPreview) {
  // In local development (e.g., on your own machine), connect to all emulators.
  connectAuthEmulator(auth, 'http://localhost:9099');
  connectFirestoreEmulator(db, 'localhost', 8080);
  connectFunctionsEmulator(functions, 'localhost', 5001);
  connectStorageEmulator(storage, 'localhost', 9199);
}

export { app, auth, db, functions };
export { app, auth, db, functions, storage };