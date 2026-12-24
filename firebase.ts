import { getApp, getApps, initializeApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";

/*
 * Firebase is configured only through NEXT_PUBLIC_FIREBASE_* variables.
 * Each one is written out in full (not read through a loop or a variable key)
 * because Next.js replaces them at build time only when spelled this way.
 *
 * Analytics is deliberately not used: getAnalytics touches `window` and breaks
 * server-side rendering.
 */
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/** False when the variables are missing: the app then runs on localStorage only. */
export const isFirebaseConfigured = Boolean(config.apiKey && config.projectId && config.appId);

let cached: Firestore | null = null;

/** Firestore, created on first use. Returns null if it is not configured or fails to start. */
export function getDb(): Firestore | null {
  if (!isFirebaseConfigured) return null;
  if (cached) return cached;
  try {
    cached = getFirestore(getApps().length ? getApp() : initializeApp(config));
    return cached;
  } catch {
    return null;
  }
}
