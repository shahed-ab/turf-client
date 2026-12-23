import type { BookingStatus, PaymentStatus } from "@/lib/types";

type BadgeStatus = BookingStatus | PaymentStatus;

const statusStyles: Record<
  BadgeStatus,
  { bg: string; text: string; dot: string; label: string }
> = {
  PENDING: {
    bg: "bg-warning-bg",
    text: "text-warning-fg",
    dot: "bg-amber-500",
    label: "Pending",
  },
  PAID: {
    bg: "bg-info-bg",
    text: "text-info-fg",
    dot: "bg-blue-600",
    label: "Paid",
  },
  APPROVED: {
    bg: "bg-success-bg",
    text: "text-success-fg",
    dot: "bg-primary",
    label: "Approved",
  },
  COMPLETED: {
    bg: "bg-neutral-bg",
    text: "text-neutral-fg",
    dot: "bg-slate-500",
    label: "Completed",
  },
  CANCELLED: {
    bg: "bg-danger-bg",
    text: "text-danger-fg",
    dot: "bg-danger",
    label: "Cancelled",
  },
  FAILED: {
    bg: "bg-danger-bg",
    text: "text-danger-fg",
    dot: "bg-danger",
    label: "Failed",
  },
  REFUND_DUE: {
    bg: "bg-danger-bg",
    text: "text-danger-fg",
    dot: "bg-danger",
    label: "Refund due",
  },
};

interface StatusBadgeProps {
  status: BadgeStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const style = statusStyles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${style.bg} ${style.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}
