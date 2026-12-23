import Link from "next/link";
import type { ReactNode } from "react";

export function TurfCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-xl border border-border bg-surface p-4 shadow-xs"
    >
      <div className="h-44 w-full animate-pulse rounded-lg bg-surface-muted" />
      <div className="mt-4 h-4 w-3/4 animate-pulse rounded-md bg-surface-muted" />
      <div className="mt-2.5 h-3 w-1/2 animate-pulse rounded-md bg-surface-muted" />
      <div className="mt-5 flex items-center justify-between">
        <div className="h-4 w-20 animate-pulse rounded-md bg-surface-muted" />
        <div className="h-7 w-16 animate-pulse rounded-md bg-surface-muted" />
      </div>
    </div>
  );
}

interface TurfGridSkeletonProps {
  count?: number;
}

export function TurfGridSkeleton({ count = 3 }: TurfGridSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading turfs"
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, index) => (
        <TurfCardSkeleton key={index} />
      ))}
    </div>
  );
}

interface TableSkeletonProps {
  rows?: number;
  columns?: string[];
}

export function TableSkeleton({
  rows = 4,
  columns = ["Turf", "Date", "Slot", "Amount", "Status"],
}: TableSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading table rows"
      className="overflow-x-auto rounded-xl border border-border bg-surface shadow-xs"
    >
      <table className="w-full min-w-[600px] border-collapse text-left">
        <thead>
          <tr className="border-b border-border bg-background">
            {columns.map((column) => (
              <th
                key={column}
                className="px-5 py-3 text-xs font-medium text-foreground-muted"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border" aria-hidden="true">
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((column, colIndex) => (
                <td key={column} className="px-5 py-4">
                  {colIndex === 0 ? (
                    <div className="h-3.5 w-36 animate-pulse rounded-full bg-surface-muted" />
                  ) : colIndex === columns.length - 1 ? (
                    <div className="h-6 w-20 animate-pulse rounded-full bg-surface-muted" />
                  ) : (
                    <div className="h-3.5 w-20 animate-pulse rounded-full bg-surface-muted" />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`rounded-xl border border-border bg-surface px-6 py-12 text-center shadow-xs ${className}`}
    >
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary-subtle text-primary">
        {icon ?? (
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
            <path d="M12 7l3.2 2.3-1.2 3.7H10L8.8 9.3 12 7z" />
            <path d="M12 2v5" />
            <path d="M15.2 9.3l4.6-1.5" />
            <path d="M14 13l3.6 4.8" />
            <path d="M10 13l-3.6 4.8" />
            <path d="M8.8 9.3L4.2 7.8" />
          </svg>
        )}
      </div>
      <h3 className="font-heading text-lg font-semibold text-foreground">
        {title}
      </h3>
      {description && (
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-foreground-secondary">
          {description}
        </p>
      )}
      {actionLabel &&
        (actionHref ? (
          <Link
            href={actionHref}
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
          >
            {actionLabel}
          </Link>
        ) : (
          onAction && (
            <button
              type="button"
              onClick={onAction}
              className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
            >
              {actionLabel}
            </button>
          )
        ))}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  retryLabel?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Couldn't load availability",
  description = "Something went wrong while fetching data. Check your connection and try again.",
  retryLabel = "Retry",
  onRetry,
  className = "",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`rounded-xl border border-border bg-surface px-6 py-12 text-center shadow-xs ${className}`}
    >
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger-bg text-danger">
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
          <path d="M2 2l20 20" />
          <path d="M8.5 16.5a5 5 0 0 1 7 0" />
          <path d="M2 8.82a15 15 0 0 1 4.17-2.65" />
          <path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76" />
          <path d="M16.85 11.25a10 10 0 0 1 2.22 1.68" />
          <path d="M5 13a10 10 0 0 1 5.24-2.76" />
          <line x1="12" y1="20" x2="12.01" y2="20" />
        </svg>
      </div>
      <h3 className="font-heading text-lg font-semibold text-foreground">
        {title}
      </h3>
      <p className="mx-auto mt-1.5 max-w-sm text-sm text-foreground-secondary">
        {description}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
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
            <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
          </svg>
          {retryLabel}
        </button>
      )}
    </div>
  );
}

interface NotFoundStateProps {
  title?: string;
  description?: string;
}

export function NotFoundState({
  title = "Page not found",
  description = "The turf or booking page you're looking for doesn't exist or may have been removed.",
}: NotFoundStateProps) {
  return (
    <div className="rounded-xl border border-border bg-surface px-6 py-14 text-center shadow-xs">
      <span className="inline-flex rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-foreground-secondary">
        404
      </span>
      <h1 className="mt-4 font-heading text-2xl font-bold text-foreground">
        {title}
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-foreground-secondary">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
        >
          Back to home
        </Link>
        <Link
          href="/turfs"
          className="inline-flex items-center justify-center rounded-lg border border-border-strong bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
        >
          Browse turfs
        </Link>
      </div>
    </div>
  );
}

interface AccessDeniedStateProps {
  title?: string;
  description?: string;
  dashboardHref?: string;
}

export function AccessDeniedState({
  title = "Access denied",
  description = "You don't have permission to open this page. Sign in with an authorized account to continue.",
  dashboardHref = "/dashboard",
}: AccessDeniedStateProps) {
  return (
    <div className="rounded-xl border border-border bg-surface px-6 py-14 text-center shadow-xs">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-warning-bg text-warning-fg">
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
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </div>
      <h1 className="font-heading text-2xl font-bold text-foreground">
        {title}
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-foreground-secondary">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={dashboardHref}
          className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
        >
          Go to dashboard
        </Link>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-lg border border-border-strong bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}

interface ToastProps {
  variant?: "success" | "error";
  message: string;
  onClose?: () => void;
  className?: string;
}

export function Toast({
  variant = "success",
  message,
  onClose,
  className = "",
}: ToastProps) {
  const isError = variant === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-xs ${
        isError
          ? "border-danger-border bg-danger-surface text-foreground"
          : "border-border bg-surface text-foreground"
      } ${className}`}
    >
      <div className="flex items-center gap-2.5">
        {isError ? (
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 text-danger"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        ) : (
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 text-primary"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        )}
        <span>{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="rounded-md p-1 text-foreground-muted transition-colors hover:bg-surface-muted hover:text-foreground"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6L6 18" />
            <path d="M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
