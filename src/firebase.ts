import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";

// For local development with emulators, we can use a minimal, hardcoded config.
// The projectId is the only essential field for the Functions emulator to build the correct URL.
const firebaseConfig = {
  projectId: "sparky-studio-project",
  apiKey: "dummy-api-key",
  authDomain: "dummy-auth-domain",
  storageBucket: "dummy-storage-bucket",
  messagingSenderId: "dummy-messaging-sender-id",
  appId: "dummy-app-id",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services and connect them to the emulators
const functions = getFunctions(app);
connectFunctionsEmulator(functions, "127.0.0.1", 5001);

const firestore = getFirestore(app);
connectFirestoreEmulator(firestore, '127.0.0.1', 8080);

const storage = getStorage(app);
connectStorageEmulator(storage, "127.0.0.1", 9199);

export { app, functions, firestore, storage };