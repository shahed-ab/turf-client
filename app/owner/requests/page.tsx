"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
  Toast,
} from "@/components/States";
import StatusBadge from "@/components/StatusBadge";
import {
  getBookings,
  getCurrentUser,
  getOwnerTurfs,
  updateBookingStatus,
} from "@/lib/api";
import type { Booking, BookingStatus, Turf } from "@/lib/types";

const PAGE_SIZE = 6;

const statusOptions: { value: BookingStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "PAID", label: "Paid" },
  { value: "APPROVED", label: "Approved" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

function formatDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function BookingRequestsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [turfs, setTurfs] = useState<Turf[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);

  const [selectedTurfId, setSelectedTurfId] = useState("ALL");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<BookingStatus | "ALL">(
    "ALL"
  );
  const [page, setPage] = useState(1);

  const fetchOwnerData = useCallback(async () => {
    const current = await getCurrentUser();
    const ownerId =
      current && current.role === "OWNER" ? current.id : "user-owner-1";
    return Promise.all([getBookings({ ownerId }), getOwnerTurfs(ownerId)]);
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [bookingList, turfList] = await fetchOwnerData();
      setBookings(bookingList);
      setTurfs(turfList);
    } catch {
      setError("Could not load booking requests. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [fetchOwnerData]);

  useEffect(() => {
    let active = true;
    fetchOwnerData()
      .then(([bookingList, turfList]) => {
        if (!active) return;
        setBookings(bookingList);
        setTurfs(turfList);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError("Could not load booking requests. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchOwnerData]);

  async function handleStatusUpdate(
    booking: Booking,
    nextStatus: BookingStatus
  ) {
    setBusyId(booking.id);
    setToast(null);
    try {
      const updated = await updateBookingStatus(booking.id, nextStatus);
      setBookings((prev) =>
        prev.map((item) => (item.id === booking.id ? updated : item))
      );

      let message = "Booking updated.";
      if (nextStatus === "APPROVED") {
        message = `Approved ${booking.playerName}'s booking at ${booking.turfName}.`;
      } else if (nextStatus === "CANCELLED") {
        message =
          updated.paymentStatus === "REFUND_DUE"
            ? "Booking declined. Payment marked as Refund due."
            : "Booking declined.";
      } else if (nextStatus === "COMPLETED") {
        message = `Marked ${booking.playerName}'s session as completed.`;
      }
      setToast({ variant: "success", message });
    } catch (err) {
      setToast({
        variant: "error",
        message:
          err instanceof Error ? err.message : "Could not update booking.",
      });
    } finally {
      setBusyId(null);
    }
  }

  function resetFilters() {
    setSelectedTurfId("ALL");
    setSelectedDate("");
    setSelectedStatus("ALL");
    setPage(1);
  }

  const hasFilters =
    selectedTurfId !== "ALL" ||
    selectedDate !== "" ||
    selectedStatus !== "ALL";

  const filteredBookings = useMemo(() => {
    return bookings.filter((item) => {
      if (selectedTurfId !== "ALL" && item.turfId !== selectedTurfId) {
        return false;
      }
      if (selectedDate && item.date !== selectedDate) {
        return false;
      }
      if (selectedStatus !== "ALL" && item.status !== selectedStatus) {
        return false;
      }
      return true;
    });
  }, [bookings, selectedTurfId, selectedDate, selectedStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedBookings = filteredBookings.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const inputClass =
    "h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
          Booking requests
        </h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Approve paid player reservations, decline conflicting slots, or mark
          played sessions as completed.
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-surface p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
        <div>
          <label
            htmlFor="filter-turf"
            className="mb-1.5 block text-xs font-medium text-foreground-secondary"
          >
            Turf
          </label>
          <select
            id="filter-turf"
            value={selectedTurfId}
            onChange={(e) => {
              setSelectedTurfId(e.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="ALL">All turfs</option>
            {turfs.map((turf) => (
              <option key={turf.id} value={turf.id}>
                {turf.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-date"
            className="mb-1.5 block text-xs font-medium text-foreground-secondary"
          >
            Date
          </label>
          <input
            id="filter-date"
            type="date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setPage(1);
            }}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="filter-status"
            className="mb-1.5 block text-xs font-medium text-foreground-secondary"
          >
            Status
          </label>
          <select
            id="filter-status"
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value as BookingStatus | "ALL");
              setPage(1);
            }}
            className={inputClass}
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={resetFilters}
          disabled={!hasFilters}
          className="inline-flex h-10 items-center justify-center rounded-lg border border-border-strong bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset filters
        </button>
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
            "Player",
            "Turf",
            "Date",
            "Slot",
            "Amount",
            "Status",
            "Actions",
          ]}
        />
      ) : error ? (
        <ErrorState
          title="Couldn't load booking requests"
          description={error}
          onRetry={() => void handleRetry()}
        />
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          title="No booking requests found"
          description={
            hasFilters
              ? "Try changing or resetting your filters to see more reservations."
              : "Incoming bookings for your turfs will appear here."
          }
          actionLabel={hasFilters ? "Reset filters" : undefined}
          onAction={hasFilters ? resetFilters : undefined}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-xs">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-background text-xs font-medium text-foreground-muted">
                  <th className="px-5 py-3">Player</th>
                  <th className="px-5 py-3">Turf</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Slot</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {paginatedBookings.map((booking) => {
                  const isBusy = busyId === booking.id;
                  return (
                    <tr key={booking.id} className="hover:bg-background/60">
                      <td className="px-5 py-4">
                        <p className="font-medium text-foreground">
                          {booking.playerName}
                        </p>
                        <p className="text-xs text-foreground-muted">
                          {booking.playerEmail}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-foreground">
                        {booking.turfName}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-foreground-secondary">
                        {formatDate(booking.date)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-foreground-secondary">
                        {booking.slotLabel}
                      </td>
                      <td className="px-5 py-4 font-medium text-foreground">
                        ৳{booking.totalAmount.toLocaleString("en-IN")}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={booking.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        {booking.status === "PAID" ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handleStatusUpdate(booking, "APPROVED")
                              }
                              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void handleStatusUpdate(booking, "CANCELLED")
                              }
                              className="rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-danger transition-colors hover:bg-danger-surface disabled:opacity-50"
                            >
                              Decline
                            </button>
                          </div>
                        ) : booking.status === "APPROVED" ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              void handleStatusUpdate(booking, "COMPLETED")
                            }
                            className="rounded-lg border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted disabled:opacity-50"
                          >
                            Mark completed
                          </button>
                        ) : (
                          <span className="text-foreground-muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-foreground-muted">
              Showing {startIndex + 1}–
              {Math.min(startIndex + PAGE_SIZE, filteredBookings.length)} of{" "}
              {filteredBookings.length}{" "}
              {filteredBookings.length === 1 ? "request" : "requests"}
            </p>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-9 items-center rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-foreground hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                        num === safePage
                          ? "bg-primary text-white"
                          : "border border-border-strong bg-surface text-foreground hover:bg-surface-muted"
                      }`}
                    >
                      {num}
                    </button>
                  )
                )}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-9 items-center rounded-lg border border-border-strong bg-surface px-3 text-xs font-medium text-foreground hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
