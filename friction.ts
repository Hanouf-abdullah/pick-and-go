import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { getDb } from "@/lib/firebase";

export interface FrictionEvent {
  page: string;
  eventType: string;
  dwellTimeMs: number;
  errorCount: number;
  /** Which adaptation was applied (or whether one was). */
  adaptationApplied: string | boolean;
}

/** Set by the store when someone signs in or out. */
let currentEmail: string | null = null;
export function setFrictionUser(email: string | null) {
  currentEmail = email;
}

const num = (n: number) => (Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0);

/**
 * Writes one friction event to the `frictionLogs` collection.
 * Fire-and-forget: it returns nothing and never throws, so a failed write
 * (weak network, Firestore not configured) cannot affect the screen.
 */
export function logFriction(event: FrictionEvent): void {
  try {
    if (typeof window === "undefined") return;
    const db = getDb();
    if (!db) return;
    addDoc(collection(db, "frictionLogs"), {
      page: String(event.page).slice(0, 200),
      eventType: String(event.eventType).slice(0, 100),
      dwellTimeMs: num(event.dwellTimeMs),
      errorCount: num(event.errorCount),
      adaptationApplied:
        typeof event.adaptationApplied === "boolean" ? event.adaptationApplied : String(event.adaptationApplied).slice(0, 100),
      userEmail: currentEmail,
      timestamp: serverTimestamp(),
    }).catch(() => {
      /* logging must never break the interface */
    });
  } catch {
    /* ignore */
  }
}
