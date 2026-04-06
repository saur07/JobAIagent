import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

let firebaseConfig;
try {
  // @ts-ignore
  firebaseConfig = await import("../firebase-applet-config.json");
} catch (e) {
  console.warn("Firebase config not found. Please set up Firebase in the UI.");
}

const app = firebaseConfig ? initializeApp(firebaseConfig.default || firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app, (firebaseConfig.default || firebaseConfig).firestoreDatabaseId) : null;
