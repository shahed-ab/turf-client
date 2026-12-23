"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState } from "@/components/States";
import { getAdminStats, getAdminUsers, getBookings } from "@/lib/api";
import type { AdminStats, Booking, BookingStatus, Role, User } from "@/lib/types";

const monthlyRevenue = [
  { month: "Jul", amount: 185000 },
  { month: "Aug", amount: 224000 },
  { month: "Sep", amount: 210000 },
  { month: "Oct", amount: 268000 },
  { month: "Nov", amount: 305000 },
  { month: "Dec", amount: 342000 },
];

const statusMeta: {
  key: BookingStatus;
  label: string;
  dot: string;
  bar: string;
}[] = [
  { key: "COMPLETED", label: "Completed", dot: "bg-slate-600", bar: "bg-slate-600" },
  { key: "APPROVED", label: "Approved", dot: "bg-primary", bar: "bg-primary" },
  { key: "PAID", label: "Paid", dot: "bg-blue-600", bar: "bg-blue-600" },
  { key: "PENDING", label: "Pending", dot: "bg-amber-500", bar: "bg-amber-500" },
  { key: "CANCELLED", label: "Cancelled", dot: "bg-danger", bar: "bg-danger" },
];

const roleBadge: Record<Role, { label: string; style: string }> = {
  PLAYER: { label: "Player", style: "bg-primary-soft text-primary-foreground" },
  OWNER: { label: "Turf owner", style: "bg-warning-bg text-warning-fg" },
  ADMIN: { label: "Admin", style: "bg-neutral-bg text-neutral-fg" },
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function formatDate(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(() => {
    return Promise.all([getAdminStats(), getAdminUsers(), getBookings()]);
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [adminStats, userList, bookingList] = await fetchAll();
      setStats(adminStats);
      setUsers(userList);
      setBookings(bookingList);
    } catch {
      setError("Could not load platform overview data.");
    } finally {
      setLoading(false);
    }
  }, [fetchAll]);

  useEffect(() => {
    let active = true;
    fetchAll()
      .then(([adminStats, userList, bookingList]) => {
        if (!active) return;
        setStats(adminStats);
        setUsers(userList);
        setBookings(bookingList);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError("Could not load platform overview data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchAll]);

  const playerCount = users.filter((u) => u.role === "PLAYER").length;
  const ownerCount = users.filter((u) => u.role === "OWNER").length;
  const maxRevenue = Math.max(...monthlyRevenue.map((m) => m.amount), 1);
  const totalBookings = bookings.length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
          Overview
        </h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Monitor platform growth, monthly Taka revenue, booking statuses, and
          recent user signups.
        </p>
      </div>

      {error ? (
        <ErrorState
          title="Couldn't load admin overview"
          description={error}
          onRetry={() => void handleRetry()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
              <p className="text-sm font-medium text-foreground-secondary">
                Total users
              </p>
              <p className="mt-3 font-heading text-3xl font-bold text-foreground">
                {loading ? "—" : (stats?.totalUsers ?? 0).toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                {loading
                  ? "Loading..."
                  : `${playerCount} players · ${ownerCount} owners`}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
              <p className="text-sm font-medium text-foreground-secondary">
                Total turfs
              </p>
              <p className="mt-3 font-heading text-3xl font-bold text-foreground">
                {loading ? "—" : (stats?.totalTurfs ?? 0).toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                Active listings
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
              <p className="text-sm font-medium text-foreground-secondary">
                Total bookings
              </p>
              <p className="mt-3 font-heading text-3xl font-bold text-foreground">
                {loading
                  ? "—"
                  : (stats?.totalBookings ?? 0).toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-foreground-muted">
                Across all venues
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
                {loading
                  ? "Loading..."
                  : `Refund due: ৳${(stats?.refundDueAmount ?? 0).toLocaleString("en-IN")}`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
            <section className="flex flex-col rounded-xl border border-border bg-surface p-6 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    Revenue by month
                  </h2>
                  <p className="mt-0.5 text-xs text-foreground-muted">
                    Monthly gross booking revenue in Taka (৳)
                  </p>
                </div>
                <span className="text-xs font-semibold text-primary">
                  6 months
                </span>
              </div>

              <div className="mt-8 flex flex-1 items-end justify-between gap-3 pt-4">
                {monthlyRevenue.map((item, idx) => {
                  const heightPct = Math.round((item.amount / maxRevenue) * 100);
                  const isLatest = idx === monthlyRevenue.length - 1;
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
              <h2 className="font-heading text-lg font-semibold text-foreground">
                Bookings by status
              </h2>
              <p className="mt-0.5 text-xs text-foreground-muted">
                Distribution across all {loading ? "—" : totalBookings}{" "}
                reservations
              </p>

              {loading ? (
                <div className="mt-6 space-y-3" role="status">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <div
                      key={n}
                      className="h-8 animate-pulse rounded-md bg-surface-muted"
                    />
                  ))}
                </div>
              ) : totalBookings === 0 ? (
                <EmptyState
                  title="No bookings yet"
                  description="Booking status breakdown will appear once reservations are created."
                  className="mt-4 border-0 py-6 shadow-none"
                />
              ) : (
                <div className="mt-6 space-y-4">
                  {statusMeta.map((item) => {
                    const count = bookings.filter(
                      (b) => b.status === item.key
                    ).length;
                    const pct = Math.round((count / totalBookings) * 100);
                    return (
                      <div key={item.key} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2 text-foreground">
                            <span
                              className={`h-2 w-2 rounded-full ${item.dot}`}
                            />
                            {item.label}
                          </span>
                          <span className="font-medium text-foreground-secondary">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                          <div
                            style={{ width: `${pct}%` }}
                            className={`h-full rounded-full ${item.bar}`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <section className="rounded-xl border border-border bg-surface p-6 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  Recent signups
                </h2>
                <p className="mt-0.5 text-xs text-foreground-muted">
                  Newest players and turf owners registered on TurfBook
                </p>
              </div>
              <Link
                href="/admin/users"
                className="text-xs font-medium text-primary hover:text-primary-hover"
              >
                View all users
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
              ) : users.length === 0 ? (
                <EmptyState
                  title="No users yet"
                  description="Registered users will appear here."
                  className="border-0 py-8 shadow-none"
                />
              ) : (
                <ul className="divide-y divide-border">
                  {users.slice(0, 5).map((user) => {
                    const badge = roleBadge[user.role];
                    return (
                      <li
                        key={user.id}
                        className="flex items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-xs font-semibold text-primary-foreground">
                            {getInitials(user.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">
                              {user.name}
                            </p>
                            <p className="truncate text-xs text-foreground-muted">
                              {user.email}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.style}`}
                          >
                            {badge.label}
                          </span>
                          <span className="hidden text-xs text-foreground-muted sm:inline">
                            {formatDate(user.createdAt)}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
