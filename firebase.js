import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const hasConfig = Object.values(firebaseConfig).every(Boolean);

if (!hasConfig) {
  console.warn("Firebase environment variables not fully configured. Some values are missing.", {
    hasApiKey: !!firebaseConfig.apiKey,
    hasAuthDomain: !!firebaseConfig.authDomain,
    hasProjectId: !!firebaseConfig.projectId,
    hasStorageBucket: !!firebaseConfig.storageBucket,
    hasMessagingSenderId: !!firebaseConfig.messagingSenderId,
    hasAppId: !!firebaseConfig.appId,
  });
}

let app;
if (hasConfig) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
}

export const firebaseAvailable = Boolean(app);
export const auth = firebaseAvailable ? getAuth(app) : null;
export const db = firebaseAvailable ? getFirestore(app) : null;

export async function ensureAnonymousUser() {
  if (!firebaseAvailable || !auth) return null;

  const existing = auth.currentUser;
  if (existing) return existing;

  const cred = await signInAnonymously(auth);
  return cred.user;
}

export function watchAuth(callback) {
  if (!firebaseAvailable || !auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

