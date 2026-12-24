"use client";

import { useEffect, useState } from "react";
import { TriangleAlert } from "lucide-react";
import { useStore } from "@/lib/store";

/** Small notice for the Firestore connection: loading while the account is read, and an error with Retry. */
export function SyncStatus() {
  const { syncing, syncError, retrySync } = useStore();
  const [slow, setSlow] = useState(false);

  // Only show "Syncing…" if the read takes a moment, so fast connections don't flash it.
  useEffect(() => {
    if (!syncing) return;
    const t = window.setTimeout(() => setSlow(true), 400);
    return () => {
      window.clearTimeout(t);
      setSlow(false);
    };
  }, [syncing]);

  if (syncError) {
    return (
      <div className="pointer-events-none fixed inset-x-0 top-3 z-40 mx-auto max-w-[430px] px-4">
        <div role="alert" className="pointer-events-auto flex items-center gap-2 rounded-lg bg-danger-soft p-3 text-sm text-danger">
          <TriangleAlert className="h-5 w-5 shrink-0" aria-hidden />
          <span className="flex-1">{syncError}</span>
          <button type="button" onClick={retrySync} className="shrink-0 font-semibold underline">
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (syncing && slow) {
    return (
      <div className="pointer-events-none fixed inset-x-0 top-3 z-40 mx-auto flex max-w-[430px] justify-center px-4">
        <p role="status" aria-busy="true" className="rounded-full bg-cream px-3 py-1 text-[13px] font-semibold text-teal shadow">
          Syncing…
        </p>
      </div>
    );
  }

  return null;
}
