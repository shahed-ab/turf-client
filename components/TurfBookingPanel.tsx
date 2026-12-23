"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ErrorState, Toast } from "@/components/States";
import { createBooking, getTurfSlots, payBooking } from "@/lib/api";
import type { TimeSlot, Turf } from "@/lib/types";

interface TurfBookingPanelProps {
  turf: Turf;
}

function getTodayDhaka(): string {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return parts;
}

export default function TurfBookingPanel({ turf }: TurfBookingPanelProps) {
  const router = useRouter();
  const [date, setDate] = useState<string>(() => getTodayDhaka());
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);

  const loadSlots = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSelectedHour(null);
    try {
      const data = await getTurfSlots(turf.id, date);
      setSlots(data);
    } catch {
      setError("Could not load available slots. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [turf.id, date]);

  useEffect(() => {
    let active = true;
    getTurfSlots(turf.id, date)
      .then((data) => {
        if (!active) return;
        setSlots(data);
        setError(null);
        setSelectedHour(null);
      })
      .catch(() => {
        if (active) {
          setError("Could not load available slots. Please try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [turf.id, date]);

  const selectedSlot = slots.find((slot) => slot.hour === selectedHour) ?? null;

  async function handleBookAndPay() {
    if (selectedHour === null) {
      setToast({
        variant: "error",
        message: "Please choose an available hourly slot first.",
      });
      return;
    }

    setSubmitting(true);
    setToast(null);
    try {
      const booking = await createBooking({
        turfId: turf.id,
        date,
        startHour: selectedHour,
      });
      const { GatewayPageURL } = await payBooking(booking.id);
      window.location.assign(GatewayPageURL);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Payment could not be started. Please try again.";
      if (message.toLowerCase().includes("authentication")) {
        router.push(`/login?next=${encodeURIComponent(`/turfs/${turf.id}`)}`);
        return;
      }
      setToast({ variant: "error", message });
      await loadSlots();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <aside className="rounded-xl border border-border bg-surface p-6 shadow-xs lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-2">
        <p className="font-heading text-2xl font-bold text-foreground">
          ৳{turf.pricePerHour.toLocaleString("en-IN")}
          <span className="font-sans text-sm font-normal text-foreground-muted">
            /hour
          </span>
        </p>
        <span className="rounded-full bg-primary-subtle px-2.5 py-0.5 text-xs font-medium text-primary-foreground">
          Instant booking
        </span>
      </div>

      <div className="mt-5">
        <label
          htmlFor="booking-date"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Select date
        </label>
        <input
          id="booking-date"
          type="date"
          min={getTodayDhaka()}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="h-11 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-foreground">
            Choose hourly slot
          </span>
          <div className="flex items-center gap-3 text-[11px] text-foreground-muted">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full border border-border-strong bg-surface" />
              Open
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" />
              Selected
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-surface-muted border border-border" />
              Booked
            </span>
          </div>
        </div>

        <div className="mt-3">
          {loading ? (
            <div
              role="status"
              aria-label="Loading slots"
              className="grid grid-cols-2 gap-2"
            >
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="h-10 animate-pulse rounded-lg bg-surface-muted"
                />
              ))}
            </div>
          ) : error ? (
            <ErrorState
              title="Couldn't load slots"
              description={error}
              onRetry={() => void loadSlots()}
              className="py-8"
            />
          ) : slots.length === 0 ? (
            <p className="rounded-lg border border-border bg-background px-4 py-6 text-center text-sm text-foreground-secondary">
              No slots configured for this turf.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {slots.map((slot) => {
                const disabled = slot.availability !== "AVAILABLE";
                const isSelected = selectedHour === slot.hour;
                return (
                  <button
                    key={slot.hour}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedHour(slot.hour)}
                    aria-pressed={isSelected}
                    className={`rounded-lg border px-2 py-2.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-primary bg-primary text-white"
                        : disabled
                          ? "cursor-not-allowed border-border bg-surface-muted text-foreground-muted line-through opacity-75"
                          : "border-border-strong bg-surface text-foreground hover:border-primary hover:text-primary"
                    }`}
                  >
                    {slot.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 rounded-lg border border-border bg-background p-4">
        <div className="flex items-center justify-between text-sm text-foreground-secondary">
          <span>
            {selectedSlot
              ? `1 hour (${selectedSlot.label})`
              : "No slot selected"}
          </span>
          <span className="font-medium text-foreground">
            ৳{selectedSlot ? turf.pricePerHour.toLocaleString("en-IN") : 0}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between text-sm text-foreground-secondary">
          <span>Booking fee</span>
          <span className="font-medium text-foreground">৳0</span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
          <span className="text-sm font-semibold text-foreground">Total</span>
          <span className="font-heading text-xl font-bold text-foreground">
            ৳{selectedSlot ? turf.pricePerHour.toLocaleString("en-IN") : 0}
          </span>
        </div>
      </div>

      {toast && (
        <Toast
          variant={toast.variant}
          message={toast.message}
          onClose={() => setToast(null)}
          className="mt-4"
        />
      )}

      <button
        type="button"
        disabled={submitting || selectedHour === null}
        onClick={() => void handleBookAndPay()}
        className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        {submitting ? "Processing..." : "Pay with SSLCommerz"}
      </button>
    </aside>
  );
}
