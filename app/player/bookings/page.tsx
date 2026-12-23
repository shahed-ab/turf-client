"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
  Toast,
} from "@/components/States";
import StatusBadge from "@/components/StatusBadge";
import {
  deleteBooking,
  getBookings,
  getCurrentUser,
  payBooking,
  updateBookingStatus,
} from "@/lib/api";
import type { Booking } from "@/lib/types";

type TabKey = "ALL" | "UPCOMING" | "COMPLETED" | "CANCELLED";

function formatDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function filterByTab(items: Booking[], tab: TabKey): Booking[] {
  if (tab === "UPCOMING") {
    return items.filter(
      (item) =>
        item.status === "PENDING" ||
        item.status === "PAID" ||
        item.status === "APPROVED"
    );
  }
  if (tab === "COMPLETED") {
    return items.filter((item) => item.status === "COMPLETED");
  }
  if (tab === "CANCELLED") {
    return items.filter((item) => item.status === "CANCELLED");
  }
  return items;
}

export default function PlayerBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tab, setTab] = useState<TabKey>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const current = await getCurrentUser();
      const playerId =
        current && current.role === "PLAYER" ? current.id : "user-player-1";
      const list = await getBookings({ playerId });
      setBookings(list);
    } catch {
      setError("Could not load your bookings. Please try again.");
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
        return getBookings({ playerId });
      })
      .then((list) => {
        if (!active) return;
        setBookings(list);
        setError(null);
      })
      .catch(() => {
        if (active) setError("Could not load your bookings. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handlePay(id: string) {
    setBusyId(id);
    setToast(null);
    try {
      const { GatewayPageURL } = await payBooking(id);
      window.location.assign(GatewayPageURL);
    } catch (err) {
      setToast({
        variant: "error",
        message: err instanceof Error ? err.message : "Payment failed.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancel(booking: Booking) {
    setBusyId(booking.id);
    setToast(null);
    try {
      const updated = await updateBookingStatus(booking.id, "CANCELLED");
      setBookings((prev) =>
        prev.map((item) => (item.id === booking.id ? updated : item))
      );
      setToast({
        variant: "success",
        message:
          updated.paymentStatus === "REFUND_DUE"
            ? "Booking cancelled. Payment marked as Refund due."
            : "Booking cancelled.",
      });
    } catch (err) {
      setToast({
        variant: "error",
        message:
          err instanceof Error ? err.message : "Could not cancel booking.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    setToast(null);
    try {
      await deleteBooking(id);
      setBookings((prev) => prev.filter((item) => item.id !== id));
      setToast({ variant: "success", message: "Booking deleted." });
    } catch (err) {
      setToast({
        variant: "error",
        message:
          err instanceof Error ? err.message : "Could not delete booking.",
      });
    } finally {
      setBusyId(null);
    }
  }

  const tabs: { key: TabKey; label: string; count: number }[] = [
    { key: "ALL", label: "All", count: bookings.length },
    {
      key: "UPCOMING",
      label: "Upcoming",
      count: filterByTab(bookings, "UPCOMING").length,
    },
    {
      key: "COMPLETED",
      label: "Completed",
      count: filterByTab(bookings, "COMPLETED").length,
    },
    {
      key: "CANCELLED",
      label: "Cancelled",
      count: filterByTab(bookings, "CANCELLED").length,
    },
  ];

  const visibleBookings = filterByTab(bookings, tab);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            My bookings
          </h1>
          <p className="mt-1 text-sm text-foreground-secondary">
            Manage your reservations, complete pending payments, or cancel
            upcoming slots.
          </p>
        </div>
        <Link
          href="/turfs"
          className="inline-flex h-10 w-fit items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
        >
          + Book a turf
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-6 border-b border-border">
        {tabs.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`border-b-2 pb-3 text-sm font-medium transition-colors ${
                active
                  ? "border-primary text-primary"
                  : "border-transparent text-foreground-secondary hover:text-foreground"
              }`}
            >
              {item.label} ({item.count})
            </button>
          );
        })}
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
          rows={5}
          columns={[
            "Turf",
            "Date",
            "Slot",
            "Amount",
            "Booking status",
            "Payment status",
            "Actions",
          ]}
        />
      ) : error ? (
        <ErrorState
          title="Couldn't load bookings"
          description={error}
          onRetry={() => void loadBookings()}
        />
      ) : visibleBookings.length === 0 ? (
        <EmptyState
          title="No bookings found"
          description={
            tab === "ALL"
              ? "Find a football, cricket, or badminton pitch near you and book your first hourly slot."
              : "There are no bookings in this status tab."
          }
          actionLabel={tab === "ALL" ? "Browse turfs" : "Show all bookings"}
          actionHref={tab === "ALL" ? "/turfs" : undefined}
          onAction={tab === "ALL" ? undefined : () => setTab("ALL")}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-xs">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-background text-xs font-medium text-foreground-muted">
                <th className="px-5 py-3">Turf</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Slot</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Booking status</th>
                <th className="px-5 py-3">Payment status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {visibleBookings.map((booking) => {
                const isBusy = busyId === booking.id;
                const canDelete =
                  booking.status === "CANCELLED" &&
                  booking.paymentStatus !== "PAID" &&
                  booking.paymentStatus !== "REFUND_DUE";
                const canCancel =
                  booking.status === "PENDING" ||
                  booking.status === "PAID" ||
                  booking.status === "APPROVED";

                return (
                  <tr key={booking.id} className="hover:bg-background/60">
                    <td className="px-5 py-4">
                      <p className="font-medium text-foreground">
                        {booking.turfName}
                      </p>
                      <p className="text-xs text-foreground-muted">
                        {booking.turfArea}
                      </p>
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
                    <td className="px-5 py-4">
                      <StatusBadge status={booking.paymentStatus} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {booking.status === "PENDING" && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handlePay(booking.id)}
                            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-hover disabled:opacity-50"
                          >
                            Pay now
                          </button>
                        )}
                        {canCancel && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleCancel(booking)}
                            className="rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger-surface disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDelete(booking.id)}
                            className="rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger-surface disabled:opacity-50"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
