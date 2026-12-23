"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/States";
import StatusBadge from "@/components/StatusBadge";
import { getAdminPayments } from "@/lib/api";
import type { Payment, PaymentStatus } from "@/lib/types";

const PAGE_SIZE = 8;

const statusOptions: { value: PaymentStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All statuses" },
  { value: "PAID", label: "Paid" },
  { value: "REFUND_DUE", label: "Refund due" },
  { value: "PENDING", label: "Pending" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

function formatDate(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "ALL">(
    "ALL"
  );
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getAdminPayments();
      setPayments(list);
    } catch {
      setError("Could not load payments. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getAdminPayments()
      .then((list) => {
        if (!active) return;
        setPayments(list);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError("Could not load payments. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const paidPayments = payments.filter((p) => p.status === "PAID");
  const refundDuePayments = payments.filter((p) => p.status === "REFUND_DUE");
  const failedPayments = payments.filter(
    (p) => p.status === "FAILED" || p.status === "CANCELLED"
  );

  const totalReceived = paidPayments.reduce((sum, p) => sum + p.amount, 0);
  const totalRefundDue = refundDuePayments.reduce(
    (sum, p) => sum + p.amount,
    0
  );
  const totalFailed = failedPayments.reduce((sum, p) => sum + p.amount, 0);

  function resetFilters() {
    setStatusFilter("ALL");
    setFromDate("");
    setToDate("");
    setPage(1);
  }

  const hasFilters =
    statusFilter !== "ALL" || fromDate !== "" || toDate !== "";

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      if (statusFilter !== "ALL" && payment.status !== statusFilter) {
        return false;
      }
      const dateStr = (payment.paidAt ?? payment.createdAt).slice(0, 10);
      if (fromDate && dateStr < fromDate) {
        return false;
      }
      if (toDate && dateStr > toDate) {
        return false;
      }
      return true;
    });
  }, [payments, statusFilter, fromDate, toDate]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPayments.length / PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedPayments = filteredPayments.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const inputClass =
    "h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
          Payments
        </h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Track SSLCommerz transactions, pending refunds for declined bookings,
          and failed payment attempts.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
          <p className="text-sm font-medium text-foreground-secondary">
            Total received
          </p>
          <p className="mt-3 font-heading text-3xl font-bold text-foreground">
            {loading ? "—" : `৳${totalReceived.toLocaleString("en-IN")}`}
          </p>
          <p className="mt-1 text-xs text-foreground-muted">
            {loading
              ? "Loading..."
              : `${paidPayments.length} verified settlements`}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
          <p className="text-sm font-medium text-foreground-secondary">
            Refunds due
          </p>
          <p className="mt-3 font-heading text-3xl font-bold text-foreground">
            {loading ? "—" : `৳${totalRefundDue.toLocaleString("en-IN")}`}
          </p>
          <p className="mt-1 text-xs text-foreground-muted">
            {loading
              ? "Loading..."
              : `${refundDuePayments.length} bookings awaiting refund`}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
          <p className="text-sm font-medium text-foreground-secondary">
            Failed / cancelled
          </p>
          <p className="mt-3 font-heading text-3xl font-bold text-foreground">
            {loading ? "—" : `৳${totalFailed.toLocaleString("en-IN")}`}
          </p>
          <p className="mt-1 text-xs text-foreground-muted">
            {loading
              ? "Loading..."
              : `${failedPayments.length} unsuccessful attempts`}
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-surface p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
        <div>
          <label
            htmlFor="payment-status"
            className="mb-1.5 block text-xs font-medium text-foreground-secondary"
          >
            Status
          </label>
          <select
            id="payment-status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as PaymentStatus | "ALL");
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

        <div>
          <label
            htmlFor="payment-from"
            className="mb-1.5 block text-xs font-medium text-foreground-secondary"
          >
            From date
          </label>
          <input
            id="payment-from"
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="payment-to"
            className="mb-1.5 block text-xs font-medium text-foreground-secondary"
          >
            To date
          </label>
          <input
            id="payment-to"
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
            className={inputClass}
          />
        </div>

        <button
          type="button"
          onClick={resetFilters}
          disabled={!hasFilters}
          className="inline-flex h-10 items-center justify-center rounded-lg border border-border-strong bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset
        </button>
      </div>

      {loading ? (
        <TableSkeleton
          rows={5}
          columns={[
            "Transaction ID",
            "Player",
            "Turf",
            "Method",
            "Amount",
            "Status",
            "Date",
          ]}
        />
      ) : error ? (
        <ErrorState
          title="Couldn't load payments"
          description={error}
          onRetry={() => void handleRetry()}
        />
      ) : filteredPayments.length === 0 ? (
        <EmptyState
          title="No payments found"
          description={
            hasFilters
              ? "No transactions match your selected status or date range."
              : "Online payment transactions will appear here."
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
                  <th className="px-5 py-3">Transaction ID</th>
                  <th className="px-5 py-3">Player</th>
                  <th className="px-5 py-3">Turf</th>
                  <th className="px-5 py-3">Method</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {paginatedPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-background/60">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-foreground">
                      {payment.transactionId}
                    </td>
                    <td className="px-5 py-4 text-foreground">
                      {payment.userName}
                    </td>
                    <td className="px-5 py-4 text-foreground-secondary">
                      {payment.turfName}
                    </td>
                    <td className="px-5 py-4 text-foreground-secondary">
                      {payment.method}
                    </td>
                    <td className="px-5 py-4 font-medium text-foreground">
                      ৳{payment.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={payment.status} />
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-foreground-secondary">
                      {formatDate(payment.paidAt ?? payment.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-foreground-muted">
              Showing {startIndex + 1}–
              {Math.min(startIndex + PAGE_SIZE, filteredPayments.length)} of{" "}
              {filteredPayments.length}{" "}
              {filteredPayments.length === 1 ? "payment" : "payments"}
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
