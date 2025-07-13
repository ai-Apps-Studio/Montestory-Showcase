/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCI2rSrUrbzzpoJ16wH6wDlkohzWwo2iqc",
  authDomain: "ai-play-learn-app.firebaseapp.com",
  projectId: "ai-play-learn-app",
  storageBucket: "ai-play-learn-app.appspot.com",
  messagingSenderId: "173830137578",
  appId: "1:173830137578:web:f1c7316ead9ae3c81fd993"
};

// Inițializează doar dacă nu există deja o instanță
const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);

export default app;
export { app, auth, db };
