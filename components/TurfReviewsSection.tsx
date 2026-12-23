"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { EmptyState, ErrorState, Toast } from "@/components/States";
import {
  createReview,
  deleteReview,
  getCurrentUser,
  getReviews,
  updateReview,
} from "@/lib/api";
import type { Review, User } from "@/lib/types";

interface TurfReviewsSectionProps {
  turfId: string;
  initialRating: number;
  initialReviewCount: number;
}

function StarRow({
  rating,
  onSelect,
  interactive = false,
}: {
  rating: number;
  onSelect?: (value: number) => void;
  interactive?: boolean;
}) {
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((value) => {
        const filled = value <= Math.round(rating);
        if (interactive && onSelect) {
          return (
            <button
              key={value}
              type="button"
              onClick={() => onSelect(value)}
              aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
              className={`text-xl leading-none transition-colors ${
                filled
                  ? "text-amber-500"
                  : "text-slate-300 hover:text-amber-400"
              }`}
            >
              ★
            </button>
          );
        }
        return (
          <span
            key={value}
            aria-hidden="true"
            className={`text-sm leading-none ${
              filled ? "text-amber-500" : "text-slate-300"
            }`}
          >
            ★
          </span>
        );
      })}
    </div>
  );
}

function formatReviewDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function TurfReviewsSection({
  turfId,
  initialRating,
  initialReviewCount,
}: TurfReviewsSectionProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  const [toast, setToast] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [reviewList, user] = await Promise.all([
        getReviews(turfId),
        getCurrentUser(),
      ]);
      setReviews(reviewList);
      setCurrentUser(user);
    } catch {
      setError("Could not load player reviews.");
    } finally {
      setLoading(false);
    }
  }, [turfId]);

  useEffect(() => {
    let active = true;
    Promise.all([getReviews(turfId), getCurrentUser()])
      .then(([reviewList, user]) => {
        if (!active) return;
        setReviews(reviewList);
        setCurrentUser(user);
        setError(null);
      })
      .catch(() => {
        if (active) setError("Could not load player reviews.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [turfId]);

  const userReview = currentUser
    ? reviews.find((review) => review.userId === currentUser.id) ?? null
    : null;

  const displayRating =
    reviews.length > 0
      ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length
      : initialRating;

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!comment.trim()) {
      setToast({
        variant: "error",
        message: "Please write a short comment before posting.",
      });
      return;
    }

    setSubmitting(true);
    setToast(null);
    try {
      const created = await createReview({
        turfId,
        rating,
        comment: comment.trim(),
      });
      setReviews((prev) => [created, ...prev]);
      setComment("");
      setRating(5);
      setToast({ variant: "success", message: "Review posted successfully." });
    } catch (err) {
      setToast({
        variant: "error",
        message:
          err instanceof Error ? err.message : "Could not post your review.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(review: Review) {
    setEditingId(review.id);
    setEditRating(review.rating);
    setEditComment(review.comment);
    setToast(null);
  }

  async function handleSaveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingId || !editComment.trim()) return;

    setSubmitting(true);
    try {
      const updated = await updateReview(
        editingId,
        editRating,
        editComment.trim()
      );
      setReviews((prev) =>
        prev.map((item) => (item.id === editingId ? updated : item))
      );
      setEditingId(null);
      setToast({ variant: "success", message: "Review updated." });
    } catch (err) {
      setToast({
        variant: "error",
        message:
          err instanceof Error ? err.message : "Could not update review.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteReview(id);
      setReviews((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) setEditingId(null);
      setToast({ variant: "success", message: "Review deleted." });
    } catch {
      setToast({ variant: "error", message: "Could not delete review." });
    }
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-xs">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">
            Player reviews
          </h2>
          <p className="mt-1 text-sm text-foreground-secondary">
            Verified feedback from players who booked this pitch
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-3 rounded-xl border border-border bg-background px-4 py-2.5">
          <span className="font-heading text-2xl font-bold text-foreground">
            {displayRating.toFixed(1)}
          </span>
          <div>
            <StarRow rating={displayRating} />
            <p className="text-xs text-foreground-muted">
              {reviews.length || initialReviewCount} reviews
            </p>
          </div>
        </div>
      </div>

      {toast && (
        <Toast
          variant={toast.variant}
          message={toast.message}
          onClose={() => setToast(null)}
          className="mt-5"
        />
      )}

      {currentUser && !userReview && (
        <form
          onSubmit={(e) => void handleCreate(e)}
          className="mt-6 rounded-xl border border-border bg-background p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="new-review"
              className="text-sm font-semibold text-foreground"
            >
              Leave a review
            </label>
            <StarRow rating={rating} onSelect={setRating} interactive />
          </div>
          <textarea
            id="new-review"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share how the pitch condition, floodlights, and check-in were..."
            className="mt-3 w-full rounded-lg border border-border-strong bg-surface px-3 py-2.5 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              {submitting ? "Posting..." : "Post review"}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6">
        {loading ? (
          <div className="space-y-4" role="status" aria-label="Loading reviews">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-20 animate-pulse rounded-lg bg-surface-muted"
              />
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title="Couldn't load reviews"
            description={error}
            onRetry={() => void loadData()}
            className="py-8"
          />
        ) : reviews.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            description="Be the first player to review this turf after playing."
            className="py-8"
          />
        ) : (
          <ul className="divide-y divide-border">
            {reviews.map((review) => {
              const isOwn = currentUser?.id === review.userId;
              const isEditing = editingId === review.id;

              return (
                <li key={review.id} className="py-5 first:pt-2 last:pb-0">
                  {isEditing ? (
                    <form
                      onSubmit={(e) => void handleSaveEdit(e)}
                      className="space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-foreground">
                          Edit your review
                        </span>
                        <StarRow
                          rating={editRating}
                          onSelect={setEditRating}
                          interactive
                        />
                      </div>
                      <textarea
                        rows={3}
                        value={editComment}
                        onChange={(e) => setEditComment(e.target.value)}
                        className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg border border-border-strong bg-surface px-3.5 py-1.5 text-sm font-medium text-foreground hover:bg-surface-muted"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="rounded-lg bg-primary px-4 py-1.5 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-60"
                        >
                          Save
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">
                            {review.userName}
                          </span>
                          {isOwn && (
                            <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-foreground-secondary">
                              Your review
                            </span>
                          )}
                        </div>
                        {isOwn && (
                          <div className="flex items-center gap-3 text-xs font-medium">
                            <button
                              type="button"
                              onClick={() => startEdit(review)}
                              className="text-foreground-secondary hover:text-foreground"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDelete(review.id)}
                              className="text-danger hover:underline"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="mt-1 flex items-center gap-2">
                        <StarRow rating={review.rating} />
                        <span className="text-xs text-foreground-muted">
                          {formatReviewDate(review.createdAt)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-foreground-secondary">
                        {review.comment}
                      </p>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
