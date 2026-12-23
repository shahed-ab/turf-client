"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState } from "@/components/States";
import StatusBadge from "@/components/StatusBadge";
import { getBookings, getCurrentUser, getOwnerStats } from "@/lib/api";
import type { Booking, OwnerStats, User } from "@/lib/types";

const monthlyEarnings = [
  { month: "Jul", amount: 78000 },
  { month: "Aug", amount: 94000 },
  { month: "Sep", amount: 88000 },
  { month: "Oct", amount: 110000 },
  { month: "Nov", amount: 117000 },
  { month: "Dec", amount: 124800 },
];

export default function OwnerOverviewPage() {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<OwnerStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const current = await getCurrentUser();
      const ownerId =
        current && current.role === "OWNER" ? current.id : "user-owner-1";
      const [ownerStats, list] = await Promise.all([
        getOwnerStats(ownerId),
        getBookings({ ownerId }),
      ]);
      setUser(current);
      setStats(ownerStats);
      setBookings(list);
    } catch {
      setError("Could not load owner dashboard data.");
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
        return Promise.all([
          Promise.resolve(current),
          getOwnerStats(ownerId),
          getBookings({ ownerId }),
        ]);
      })
      .then(([current, ownerStats, list]) => {
        if (!active) return;
        setUser(current);
        setStats(ownerStats);
        setBookings(list);
        setError(null);
      })
      .catch(() => {
        if (active) setError("Could not load owner dashboard data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const firstName =
    user && user.role === "OWNER" ? user.name.split(" ")[0] : "Farhan";
  const maxEarning = Math.max(...monthlyEarnings.map((m) => m.amount), 1);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Overview
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Welcome back, {firstName}. Track your venues, waiting requests, and
            monthly earnings.
          </p>
        </div>
        <Link
          href="/owner/turfs/new"
          className="inline-flex h-10 w-fit items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
        >
          + Add new turf
        </Link>
      </div>

      {error ? (
        <ErrorState
          title="Couldn't load dashboard"
          description={error}
          onRetry={() => void loadData()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
              <p className="text-sm font-medium text-foreground-secondary">
                My turfs
              </p>
              <p className="mt-3 font-heading text-3xl font-bold text-foreground">
                {loading ? "—" : (stats?.totalTurfs ?? 0)}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                Active listings
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
              <p className="text-sm font-medium text-foreground-secondary">
                Requests waiting
              </p>
              <p className="mt-3 font-heading text-3xl font-bold text-foreground">
                {loading ? "—" : (stats?.pendingRequests ?? 0)}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                Awaiting your approval
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
              <p className="text-sm font-medium text-foreground-secondary">
                Confirmed bookings
              </p>
              <p className="mt-3 font-heading text-3xl font-bold text-foreground">
                {loading ? "—" : (stats?.confirmedBookings ?? 0)}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                Approved &amp; completed
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
              <p className="text-sm font-medium text-foreground-secondary">
                Total revenue
              </p>
              <p className="mt-3 font-heading text-3xl font-bold text-foreground">
                {loading
                  ? "—"
                  : `৳${(stats?.totalRevenue ?? 0).toLocaleString("en-IN")}`}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                Verified paid bookings
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
            <section className="flex flex-col rounded-xl border border-border bg-surface p-6 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    Earnings by month
                  </h2>
                  <p className="mt-0.5 text-xs text-foreground-muted">
                    Monthly turf revenue in BDT (৳) from July to December 2026
                  </p>
                </div>
                <span className="text-xs font-semibold text-primary">
                  ৳
                  {monthlyEarnings
                    .reduce((sum, item) => sum + item.amount, 0)
                    .toLocaleString("en-IN")}{" "}
                  total
                </span>
              </div>

              <div className="mt-8 flex flex-1 items-end justify-between gap-3 pt-4">
                {monthlyEarnings.map((item, idx) => {
                  const heightPct = Math.round((item.amount / maxEarning) * 100);
                  const isLatest = idx === monthlyEarnings.length - 1;
                  return (
                    <div
                      key={item.month}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <span className="text-[11px] font-medium text-foreground-secondary">
                        ৳{Math.round(item.amount / 1000)}k
                      </span>
                      <div className="flex h-40 w-full max-w-[52px] items-end rounded-md bg-background p-0.5">
                        <div
                          style={{ height: `${heightPct}%` }}
                          className={`w-full rounded-md ${
                            isLatest ? "bg-primary" : "bg-primary/70"
                          }`}
                        />
                      </div>
                      <span
                        className={`text-xs ${
                          isLatest
                            ? "font-semibold text-foreground"
                            : "text-foreground-muted"
                        }`}
                      >
                        {item.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="rounded-xl border border-border bg-surface p-6 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  Recent bookings
                </h2>
                <Link
                  href="/owner/requests"
                  className="text-xs font-medium text-primary hover:text-primary-hover"
                >
                  View all
                </Link>
              </div>

              <div className="mt-4">
                {loading ? (
                  <div className="space-y-3" role="status">
                    {[1, 2, 3].map((n) => (
                      <div
                        key={n}
                        className="h-14 animate-pulse rounded-lg bg-surface-muted"
                      />
                    ))}
                  </div>
                ) : bookings.length === 0 ? (
                  <EmptyState
                    title="No bookings yet"
                    description="Incoming reservations for your turfs will appear here."
                    className="border-0 py-8 shadow-none"
                  />
                ) : (
                  <ul className="divide-y divide-border">
                    {bookings.slice(0, 5).map((booking) => (
                      <li
                        key={booking.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">
                            {booking.turfName}
                          </p>
                          <p className="truncate text-xs text-foreground-muted">
                            {booking.playerName} · ৳
                            {booking.totalAmount.toLocaleString("en-IN")}
                          </p>
                        </div>
                        <StatusBadge status={booking.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
