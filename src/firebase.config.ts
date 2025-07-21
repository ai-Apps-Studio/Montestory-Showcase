/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
// import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration.
// The values below are partially filled based on previous error logs.
// Please ensure they are all correct for your project.
const firebaseConfig = {
  apiKey: "AIzaSyCI2rSrUrbzzpoJ16wH6wDlkohzWwo2iqc",
  authDomain: "ai-play-learn-app.firebaseapp.com",
  projectId: "ai-play-learn-app",
  storageBucket: "ai-play-learn-app.appspot.com",
  messagingSenderId: "REPLACE_WITH_YOUR_MESSAGING_SENDER_ID",
  appId: "REPLACE_WITH_YOUR_APP_ID",
  measurementId: "G-XXXXXXXXXX" // This is optional
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// If you want to use Analytics, uncomment the line below
// export const analytics = getAnalytics(app);