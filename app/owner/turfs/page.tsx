"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
  Toast,
} from "@/components/States";
import { deleteTurf, formatHour, getCurrentUser, getOwnerTurfs } from "@/lib/api";
import type { SportType, Turf } from "@/lib/types";

const sportLabels: Record<SportType, string> = {
  FOOTBALL_7V7: "Football 7v7",
  FUTSAL: "Futsal",
  BOX_CRICKET: "Box Cricket",
  BADMINTON: "Badminton",
};

export default function OwnerTurfsPage() {
  const [turfs, setTurfs] = useState<Turf[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);

  const loadTurfs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const current = await getCurrentUser();
      const ownerId =
        current && current.role === "OWNER" ? current.id : "user-owner-1";
      const list = await getOwnerTurfs(ownerId);
      setTurfs(list);
    } catch {
      setError("Could not load your turfs. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((current) => {
        const ownerId =
          current && current.role === "OWNER" ? current.id : "user-owner-1";
        return getOwnerTurfs(ownerId);
      })
      .then((list) => {
        if (!active) return;
        setTurfs(list);
        setError(null);
      })
      .catch(() => {
        if (active) setError("Could not load your turfs. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleDelete(turf: Turf) {
    setBusyId(turf.id);
    setToast(null);
    try {
      await deleteTurf(turf.id);
      setTurfs((prev) => prev.filter((item) => item.id !== turf.id));
      setToast({
        variant: "success",
        message: `${turf.name} has been hidden from listings.`,
      });
    } catch {
      setToast({
        variant: "error",
        message: "Could not remove this turf. Please try again.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            My turfs
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Manage your listed venues, hourly rates, and daily opening hours.
          </p>
        </div>
        <Link
          href="/owner/turfs/new"
          className="inline-flex h-10 w-fit items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
        >
          + Add turf
        </Link>
      </div>

      {toast && (
        <Toast
          variant={toast.variant}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      {loading ? (
        <TableSkeleton
          rows={3}
          columns={[
            "Turf",
            "Location",
            "Sport",
            "Price / hr",
            "Opening hours",
            "Actions",
          ]}
        />
      ) : error ? (
        <ErrorState
          title="Couldn't load your turfs"
          description={error}
          onRetry={() => void loadTurfs()}
        />
      ) : turfs.length === 0 ? (
        <EmptyState
          title="No turfs listed yet"
          description="Add your first turf venue to start accepting hourly bookings online."
          actionLabel="Add turf"
          actionHref="/owner/turfs/new"
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-xs">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-background text-xs font-medium text-foreground-muted">
                  <th className="px-5 py-3">Turf</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Sport</th>
                  <th className="px-5 py-3">Price / hr</th>
                  <th className="px-5 py-3">Opening hours</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {turfs.map((turf) => (
                  <tr key={turf.id} className="hover:bg-background/60">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={turf.imageUrl}
                          alt={turf.name}
                          className="h-11 w-16 shrink-0 rounded-md object-cover"
                        />
                        <Link
                          href={`/turfs/${turf.id}`}
                          className="font-semibold text-foreground hover:text-primary"
                        >
                          {turf.name}
                        </Link>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-foreground-secondary">
                      {turf.area}, {turf.city}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full bg-neutral-bg px-2.5 py-0.5 text-xs font-medium text-neutral-fg">
                        {sportLabels[turf.sport]}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-medium text-foreground">
                      ৳{turf.pricePerHour.toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-4 text-foreground-secondary">
                      {formatHour(turf.openHour)} – {formatHour(turf.closeHour)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/owner/turfs/${turf.id}/edit`}
                          className="rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface-muted"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          disabled={busyId === turf.id}
                          onClick={() => void handleDelete(turf)}
                          className="rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger-surface disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-foreground-muted">
            Showing {turfs.length} {turfs.length === 1 ? "turf" : "turfs"}
          </p>
        </>
      )}
    </div>
  );
}
