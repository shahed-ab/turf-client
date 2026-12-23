"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
  Toast,
} from "@/components/States";
import { getAdminUsers, toggleUserBlock } from "@/lib/api";
import type { Role, User } from "@/lib/types";

const PAGE_SIZE = 6;

const roleLabel: Record<Role, string> = {
  PLAYER: "Player",
  OWNER: "Owner",
  ADMIN: "Admin",
};

function formatDate(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "BLOCKED">(
    "ALL"
  );
  const [page, setPage] = useState(1);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getAdminUsers();
      setUsers(list);
    } catch {
      setError("Could not load users. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getAdminUsers()
      .then((list) => {
        if (!active) return;
        setUsers(list);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError("Could not load users. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleToggleBlock(user: User) {
    setBusyId(user.id);
    setToast(null);
    try {
      const updated = await toggleUserBlock(user.id, !user.isBlocked);
      setUsers((prev) =>
        prev.map((item) => (item.id === user.id ? updated : item))
      );
      setToast({
        variant: "success",
        message: updated.isBlocked
          ? `${updated.name} has been blocked.`
          : `${updated.name} has been unblocked.`,
      });
    } catch (err) {
      setToast({
        variant: "error",
        message:
          err instanceof Error ? err.message : "Could not update user status.",
      });
    } finally {
      setBusyId(null);
    }
  }

  function resetFilters() {
    setSearch("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
    setPage(1);
  }

  const hasFilters =
    search.trim() !== "" || roleFilter !== "ALL" || statusFilter !== "ALL";

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      if (
        query &&
        !user.name.toLowerCase().includes(query) &&
        !user.email.toLowerCase().includes(query)
      ) {
        return false;
      }
      if (roleFilter !== "ALL" && user.role !== roleFilter) {
        return false;
      }
      if (statusFilter === "ACTIVE" && user.isBlocked) {
        return false;
      }
      if (statusFilter === "BLOCKED" && !user.isBlocked) {
        return false;
      }
      return true;
    });
  }, [users, search, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedUsers = filteredUsers.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const inputClass =
    "h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
          Users
        </h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          Search registered players, turf owners, and admins, or manage account
          access.
        </p>
      </div>

      {/* Filter bar */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-surface p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto] lg:items-end">
        <div>
          <label
            htmlFor="user-search"
            className="mb-1.5 block text-xs font-medium text-foreground-secondary"
          >
            Search
          </label>
          <div className="relative">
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
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-foreground-muted"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              id="user-search"
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Name or email..."
              className={`${inputClass} pl-9`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="user-role"
            className="mb-1.5 block text-xs font-medium text-foreground-secondary"
          >
            Role
          </label>
          <select
            id="user-role"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as Role | "ALL");
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="ALL">All roles</option>
            <option value="PLAYER">Player</option>
            <option value="OWNER">Owner</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="user-status"
            className="mb-1.5 block text-xs font-medium text-foreground-secondary"
          >
            Status
          </label>
          <select
            id="user-status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(
                e.target.value as "ALL" | "ACTIVE" | "BLOCKED"
              );
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="ALL">All</option>
            <option value="ACTIVE">Active</option>
            <option value="BLOCKED">Blocked</option>
          </select>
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
          columns={["Name", "Email", "Role", "Status", "Joined", "Actions"]}
        />
      ) : error ? (
        <ErrorState
          title="Couldn't load users"
          description={error}
          onRetry={() => void handleRetry()}
        />
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          title="No users found"
          description={
            hasFilters
              ? "No accounts match your current search or filter criteria."
              : "Registered users will appear here."
          }
          actionLabel={hasFilters ? "Reset filters" : undefined}
          onAction={hasFilters ? resetFilters : undefined}
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-xs">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-background text-xs font-medium text-foreground-muted">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {paginatedUsers.map((user) => {
                  const isBusy = busyId === user.id;
                  return (
                    <tr key={user.id} className="hover:bg-background/60">
                      <td className="px-5 py-4 font-medium text-foreground">
                        {user.name}
                      </td>
                      <td className="px-5 py-4 text-foreground-secondary">
                        {user.email}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-md border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground">
                          {roleLabel[user.role]}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {user.isBlocked ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-danger-bg px-2.5 py-1 text-xs font-medium text-danger-fg">
                            <span className="h-1.5 w-1.5 rounded-full bg-danger" />
                            Blocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-success-bg px-2.5 py-1 text-xs font-medium text-success-fg">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-foreground-secondary">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleBlock(user)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
                            user.isBlocked
                              ? "border-border-strong bg-surface text-foreground hover:bg-surface-muted"
                              : "border-danger-border bg-surface text-danger hover:bg-danger-surface"
                          }`}
                        >
                          {user.isBlocked ? "Unblock" : "Block"}
                        </button>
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
              {Math.min(startIndex + PAGE_SIZE, filteredUsers.length)} of{" "}
              {filteredUsers.length}{" "}
              {filteredUsers.length === 1 ? "user" : "users"}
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
