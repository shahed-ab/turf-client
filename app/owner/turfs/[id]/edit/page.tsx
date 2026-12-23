"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ErrorState, NotFoundState } from "@/components/States";
import TurfForm from "@/components/TurfForm";
import { getTurfById } from "@/lib/api";
import type { Turf } from "@/lib/types";

export default function EditTurfPage() {
  const params = useParams<{ id: string }>();
  const turfId = params?.id ?? "";

  const [turf, setTurf] = useState<Turf | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTurf = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getTurfById(turfId);
      setTurf(result);
    } catch {
      setError("Could not load this turf. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [turfId]);

  useEffect(() => {
    if (!turfId) return;
    let active = true;
    getTurfById(turfId)
      .then((result) => {
        if (!active) return;
        setTurf(result);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError("Could not load this turf. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [turfId]);

  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading turf form"
        className="mx-auto max-w-3xl space-y-6"
      >
        <div className="space-y-2">
          <div className="h-4 w-28 animate-pulse rounded-md bg-surface-muted" />
          <div className="h-9 w-44 animate-pulse rounded-md bg-surface-muted" />
          <div className="h-4 w-72 animate-pulse rounded-md bg-surface-muted" />
        </div>
        <div className="space-y-5 rounded-xl border border-border bg-surface p-7 shadow-xs">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="h-11 animate-pulse rounded-lg bg-surface-muted" />
            <div className="h-11 animate-pulse rounded-lg bg-surface-muted" />
          </div>
          <div className="h-11 animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-24 animate-pulse rounded-lg bg-surface-muted" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="h-11 animate-pulse rounded-lg bg-surface-muted" />
            <div className="h-11 animate-pulse rounded-lg bg-surface-muted" />
            <div className="h-11 animate-pulse rounded-lg bg-surface-muted" />
          </div>
          <div className="h-48 animate-pulse rounded-lg bg-surface-muted" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl">
        <ErrorState
          title="Couldn't load turf"
          description={error}
          onRetry={() => void loadTurf()}
        />
      </div>
    );
  }

  if (!turf) {
    return (
      <div className="mx-auto max-w-3xl">
        <NotFoundState
          title="Turf not found"
          description="This turf may have been deleted or the link is incorrect."
        />
      </div>
    );
  }

  return <TurfForm mode="edit" initialTurf={turf} />;
}
