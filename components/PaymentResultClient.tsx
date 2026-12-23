"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getBookings } from "@/lib/api";
import type { Booking } from "@/lib/types";

type ResultKind = "success" | "fail" | "cancel";

function normalizeStatus(raw: string | null): ResultKind {
  const value = (raw ?? "success").toLowerCase();
  if (value === "fail" || value === "failed") return "fail";
  if (value === "cancel" || value === "cancelled") return "cancel";
  return "success";
}

function formatDate(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function PaymentResultClient() {
  const searchParams = useSearchParams();
  const status = normalizeStatus(searchParams.get("status"));
  const bookingId = searchParams.get("bookingId");
  const reason =
    searchParams.get("reason") ?? "Gateway authorization declined";
  const tranId = searchParams.get("tranId");

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(Boolean(bookingId));

  useEffect(() => {
    if (!bookingId) {
      return;
    }
    let active = true;
    getBookings()
      .then((list) => {
        if (!active) return;
        setBooking(list.find((item) => item.id === bookingId) ?? null);
      })
      .catch(() => {
        if (active) setBooking(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [bookingId]);

  const turfHref = booking ? `/turfs/${booking.turfId}` : "/turfs";

  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading payment result"
        className="w-full max-w-lg rounded-xl border border-border bg-surface p-8 shadow-xs"
      >
        <div className="mx-auto h-12 w-12 animate-pulse rounded-full bg-surface-muted" />
        <div className="mx-auto mt-5 h-6 w-48 animate-pulse rounded-md bg-surface-muted" />
        <div className="mx-auto mt-3 h-4 w-72 animate-pulse rounded-md bg-surface-muted" />
        <div className="mt-6 h-32 animate-pulse rounded-lg bg-surface-muted" />
      </div>
    );
  }

  if (status === "fail") {
    return (
      <div className="w-full max-w-lg rounded-xl border border-border bg-surface p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger-bg text-danger">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>

        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-danger-bg px-3 py-1 text-xs font-medium text-danger-fg">
          <span className="h-1.5 w-1.5 rounded-full bg-danger" />
          Payment failed
        </span>

        <h1 className="mt-3 font-heading text-2xl font-bold text-foreground">
          We couldn&apos;t complete your payment
        </h1>
        <p className="mt-2 text-sm text-foreground-secondary">
          The transaction was declined by your bank or mobile wallet due to a
          timeout or insufficient balance. No money was deducted.
        </p>

        <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-danger-border bg-danger-surface p-4 text-left text-sm text-danger-fg">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mt-0.5 shrink-0 text-danger"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <div>
            <p className="font-semibold">Reason: {reason}</p>
            {booking && (
              <p className="mt-0.5 text-xs">
                {booking.turfName} · {formatDate(booking.date)} ·{" "}
                {booking.slotLabel} (৳
                {booking.totalAmount.toLocaleString("en-IN")})
              </p>
            )}
          </div>
        </div>

        <Link
          href={turfHref}
          className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary text-sm font-medium text-white transition-colors hover:bg-primary-hover"
        >
          Try again
        </Link>
        <Link
          href={turfHref}
          className="mt-3 inline-block text-sm font-medium text-foreground-secondary hover:text-foreground"
        >
          Back to turf
        </Link>
      </div>
    );
  }

  if (status === "cancel") {
    return (
      <div className="w-full max-w-lg rounded-xl border border-border bg-surface p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-warning-bg text-warning-fg">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="m15 9-6 6" />
            <path d="m9 9 6 6" />
          </svg>
        </div>

        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-danger-bg px-3 py-1 text-xs font-medium text-danger-fg">
          <span className="h-1.5 w-1.5 rounded-full bg-danger" />
          Cancelled
        </span>

        <h1 className="mt-3 font-heading text-2xl font-bold text-foreground">
          Payment cancelled
        </h1>
        <p className="mt-2 text-sm text-foreground-secondary">
          You exited SSLCommerz checkout before completing your payment. Your
          selected hourly slot has not been reserved and no charge was made.
        </p>

        <Link
          href={turfHref}
          className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary text-sm font-medium text-white transition-colors hover:bg-primary-hover"
        >
          Back to turf
        </Link>
        <Link
          href="/turfs"
          className="mt-3 inline-block text-sm font-medium text-foreground-secondary hover:text-foreground"
        >
          Browse other turfs
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg rounded-xl border border-border bg-surface p-8 text-center shadow-xs">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-subtle text-primary">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      </div>

      <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-info-bg px-3 py-1 text-xs font-medium text-info-fg">
        <span className="h-1.5 w-1.5 rounded-full bg-info-fg" />
        Paid
      </span>

      <h1 className="mt-3 font-heading text-2xl font-bold text-foreground">
        Payment successful
      </h1>
      <p className="mt-2 text-sm text-foreground-secondary">
        Your turf slot is confirmed. Show your transaction ID at the pitch
        check-in desk.
      </p>

      <div className="mt-6 space-y-3 rounded-lg border border-border bg-background p-4 text-left text-sm">
        <div className="flex items-center justify-between gap-4">
          <span className="text-foreground-muted">Turf</span>
          <span className="font-semibold text-foreground">
            {booking
              ? `${booking.turfName}, ${booking.turfArea}`
              : "Confirmed booking"}
          </span>
        </div>
        {booking && (
          <>
            <div className="flex items-center justify-between gap-4">
              <span className="text-foreground-muted">Date</span>
              <span className="text-foreground">{formatDate(booking.date)}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-foreground-muted">Time slot</span>
              <span className="text-foreground">{booking.slotLabel}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-foreground-muted">Amount paid</span>
              <span className="font-heading text-lg font-bold text-foreground">
                ৳{booking.totalAmount.toLocaleString("en-IN")}
              </span>
            </div>
          </>
        )}
        <div className="flex items-center justify-between gap-4 border-t border-border pt-3">
          <span className="text-foreground-muted">Transaction ID</span>
          <span className="font-medium text-foreground">
            {tranId ?? (booking ? `SSL-${booking.id.toUpperCase()}` : "SSL-2026-CONFIRMED")}
          </span>
        </div>
      </div>

      <Link
        href="/player/bookings"
        className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary text-sm font-medium text-white transition-colors hover:bg-primary-hover"
      >
        View my bookings
      </Link>
      <Link
        href="/"
        className="mt-3 inline-block text-sm font-medium text-foreground-secondary hover:text-foreground"
      >
        Back to home
      </Link>
    </div>
  );
}
