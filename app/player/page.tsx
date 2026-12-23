"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/States";
import StatusBadge from "@/components/StatusBadge";
import { getBookings, getCurrentUser, getPlayerStats } from "@/lib/api";
import type { Booking, PlayerStats, User } from "@/lib/types";

function formatDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const monthlySeries = [
  { month: "Jul", count: 2 },
  { month: "Aug", count: 3 },
  { month: "Sep", count: 2 },
  { month: "Oct", count: 4 },
  { month: "Nov", count: 3 },
  { month: "Dec", count: 4 },
];

export default function PlayerOverviewPage() {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const current = await getCurrentUser();
      const playerId =
        current && current.role === "PLAYER" ? current.id : "user-player-1";
      const [playerStats, list] = await Promise.all([
        getPlayerStats(playerId),
        getBookings({ playerId }),
      ]);
      setUser(current);
      setStats(playerStats);
      setBookings(list);
    } catch {
      setError("Could not load your dashboard overview.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((current) => {
        const playerId =
          current && current.role === "PLAYER" ? current.id : "user-player-1";
        return Promise.all([
          Promise.resolve(current),
          getPlayerStats(playerId),
          getBookings({ playerId }),
        ]);
      })
      .then(([current, playerStats, list]) => {
        if (!active) return;
        setUser(current);
        setStats(playerStats);
        setBookings(list);
        setError(null);
      })
      .catch(() => {
        if (active) setError("Could not load your dashboard overview.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const nextMatch =
    bookings.find(
      (item) => item.status === "APPROVED" || item.status === "PAID"
    ) ?? null;

  const firstName =
    user && user.role === "PLAYER" ? user.name.split(" ")[0] : "Tanvir";

  const maxCount = Math.max(...monthlySeries.map((item) => item.count), 1);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Overview
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Welcome back, {firstName}. Track your upcoming matches and recent
            bookings.
          </p>
        </div>
        <Link
          href="/turfs"
          className="inline-flex h-10 w-fit items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
        >
          + Book a turf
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
          {/* Stat cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground-secondary">
                  Upcoming bookings
                </span>
                <span className="text-primary" aria-hidden="true">
                  📅
                </span>
              </div>
              <p className="mt-3 font-heading text-3xl font-bold text-foreground">
                {loading ? "—" : (stats?.upcomingBookings ?? 0)}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                {nextMatch
                  ? `Next: ${formatDate(nextMatch.date)}`
                  : "No upcoming match"}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground-secondary">
                  Completed bookings
                </span>
                <span className="text-foreground-muted" aria-hidden="true">
                  ⚽
                </span>
              </div>
              <p className="mt-3 font-heading text-3xl font-bold text-foreground">
                {loading ? "—" : (stats?.completedBookings ?? 0)}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                Total played matches
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground-secondary">
                  Total spent
                </span>
                <span className="text-amber-500" aria-hidden="true">
                  💳
                </span>
              </div>
              <p className="mt-3 font-heading text-3xl font-bold text-foreground">
                {loading
                  ? "—"
                  : `৳${(stats?.totalSpent ?? 0).toLocaleString("en-IN")}`}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                Paid bookings total
              </p>
            </div>
          </div>

          {/* Next match + monthly chart */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
            <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-xs">
              {nextMatch ? (
                <>
                  <div className="relative">
                    <img
                      src={nextMatch.turfImageUrl}
                      alt={nextMatch.turfName}
                      className="h-40 w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-semibold text-white">
                      Next match
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-heading text-lg font-semibold text-foreground">
                          {nextMatch.turfName}
                        </h2>
                        <p className="text-xs text-foreground-muted">
                          {nextMatch.turfArea}
                        </p>
                      </div>
                      <StatusBadge status={nextMatch.status} />
                    </div>

                    <div className="mt-4 space-y-2 rounded-lg border border-border bg-background p-3 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-foreground-muted">
                          Date &amp; slot
                        </span>
                        <span className="font-medium text-foreground">
                          {formatDate(nextMatch.date)} · {nextMatch.slotLabel}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-foreground-muted">
                          Amount paid
                        </span>
                        <span className="font-semibold text-foreground">
                          ৳{nextMatch.totalAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-foreground-muted">
                        Ref: {nextMatch.id.toUpperCase()}
                      </span>
                      <Link
                        href={`/turfs/${nextMatch.turfId}`}
                        className="rounded-lg bg-primary px-4 py-2 text-xs font-medium text-white hover:bg-primary-hover"
                      >
                        View turf
                      </Link>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-5">
                  <EmptyState
                    title="No upcoming match"
                    description="Book an open evening slot to see it here."
                    actionLabel="Browse turfs"
                    actionHref="/turfs"
                    className="border-0 py-8 shadow-none"
                  />
                </div>
              )}
            </section>

            <section className="flex flex-col rounded-xl border border-border bg-surface p-6 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    Bookings per month
                  </h2>
                  <p className="mt-0.5 text-xs text-foreground-muted">
                    Monthly turf sessions booked from July to December 2026
                  </p>
                </div>
                <span className="text-xs font-medium text-primary">
                  {monthlySeries.reduce((sum, item) => sum + item.count, 0)}{" "}
                  total
                </span>
              </div>

              <div className="mt-8 flex flex-1 items-end justify-between gap-3 pt-4">
                {monthlySeries.map((item, index) => {
                  const heightPct = Math.round((item.count / maxCount) * 100);
                  const isLatest = index === monthlySeries.length - 1;
                  return (
                    <div
                      key={item.month}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <span className="text-xs font-medium text-foreground-secondary">
                        {item.count}
                      </span>
                      <div className="flex h-36 w-full max-w-[48px] items-end rounded-md bg-background p-0.5">
                        <div
                          style={{ height: `${heightPct}%` }}
                          className={`w-full rounded-md transition-all ${
                            isLatest ? "bg-primary" : "bg-primary/75"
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
          </div>

          {/* Recent bookings */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-foreground">
                Recent bookings
              </h2>
              <Link
                href="/player/bookings"
                className="text-sm font-medium text-primary hover:text-primary-hover"
              >
                View all
              </Link>
            </div>

            {loading ? (
              <TableSkeleton rows={4} />
            ) : bookings.length === 0 ? (
              <EmptyState
                title="No bookings yet"
                description="Find a football, cricket, or badminton pitch near you and book your first hourly slot."
                actionLabel="Browse turfs"
                actionHref="/turfs"
              />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-xs">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-border bg-background text-xs font-medium text-foreground-muted">
                      <th className="px-5 py-3">Turf</th>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Time slot</th>
                      <th className="px-5 py-3">Amount</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-sm">
                    {bookings.slice(0, 5).map((booking) => (
                      <tr key={booking.id} className="hover:bg-background/60">
                        <td className="px-5 py-4 font-medium text-foreground">
                          {booking.turfName}
                        </td>
                        <td className="px-5 py-4 text-foreground-secondary">
                          {formatDate(booking.date)}
                        </td>
                        <td className="px-5 py-4 text-foreground-secondary">
                          {booking.slotLabel}
                        </td>
                        <td className="px-5 py-4 font-medium text-foreground">
                          ৳{booking.totalAmount.toLocaleString("en-IN")}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={booking.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
