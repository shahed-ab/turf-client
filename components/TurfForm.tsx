"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Toast } from "@/components/States";
import { createTurf, deleteTurf, formatHour, updateTurf } from "@/lib/api";
import type { SportType, Turf } from "@/lib/types";

const sportOptions: { value: SportType; label: string }[] = [
  { value: "FOOTBALL_7V7", label: "Football 7v7" },
  { value: "FUTSAL", label: "Futsal" },
  { value: "BOX_CRICKET", label: "Box Cricket" },
  { value: "BADMINTON", label: "Badminton" },
];

const hourOptions = Array.from({ length: 19 }, (_, idx) => idx + 5); // 5 AM – 11 PM

interface FieldErrors {
  name?: string;
  area?: string;
  address?: string;
  description?: string;
  pricePerHour?: string;
  closeHour?: string;
  imageUrl?: string;
}

interface TurfFormProps {
  mode: "create" | "edit";
  initialTurf?: Turf;
}

function isValidImageUrl(value: string): boolean {
  return (
    value.startsWith("https://") ||
    value.startsWith("http://") ||
    value.startsWith("/")
  );
}

export default function TurfForm({ mode, initialTurf }: TurfFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit" && Boolean(initialTurf);

  const [name, setName] = useState(initialTurf?.name ?? "");
  const [sport, setSport] = useState<SportType>(
    initialTurf?.sport ?? "FOOTBALL_7V7"
  );
  const [area, setArea] = useState(initialTurf?.area ?? "");
  const [address, setAddress] = useState(initialTurf?.address ?? "");
  const [city, setCity] = useState(initialTurf?.city ?? "Dhaka");
  const [description, setDescription] = useState(
    initialTurf?.description ?? ""
  );
  const [amenitiesText, setAmenitiesText] = useState(
    initialTurf?.amenities.join(", ") ?? ""
  );
  const [pricePerHour, setPricePerHour] = useState(
    initialTurf ? String(initialTurf.pricePerHour) : ""
  );
  const [openHour, setOpenHour] = useState(initialTurf?.openHour ?? 6);
  const [closeHour, setCloseHour] = useState(initialTurf?.closeHour ?? 23);
  const [imageUrl, setImageUrl] = useState(initialTurf?.imageUrl ?? "");
  const [failedPreviewUrl, setFailedPreviewUrl] = useState<string | null>(null);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);

  const trimmedImageUrl = imageUrl.trim();
  const canPreviewImage =
    trimmedImageUrl.length > 0 &&
    isValidImageUrl(trimmedImageUrl) &&
    failedPreviewUrl !== trimmedImageUrl;

  function clearFieldError(field: keyof FieldErrors) {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  }

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (name.trim().length < 3) {
      next.name = "Enter a turf name (at least 3 characters).";
    }
    if (!area.trim()) {
      next.area = "Area is required.";
    }
    if (!address.trim()) {
      next.address = "Street address is required.";
    }
    if (description.trim().length < 10) {
      next.description = "Add a short description (at least 10 characters).";
    }
    const numericPrice = Number(pricePerHour);
    if (!pricePerHour.trim() || !Number.isFinite(numericPrice)) {
      next.pricePerHour = "Enter a valid hourly rate in Taka.";
    } else if (numericPrice < 500) {
      next.pricePerHour = "Minimum rate is ৳500/hr";
    }
    if (closeHour <= openHour) {
      next.closeHour = "Closing hour must be after opening hour.";
    }
    if (!trimmedImageUrl) {
      next.imageUrl = "Image URL is required.";
    } else if (!isValidImageUrl(trimmedImageUrl)) {
      next.imageUrl = "Use a full http(s) URL or relative path starting with /.";
    }
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setToast(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      name: name.trim(),
      sport,
      area: area.trim(),
      address: address.trim(),
      city: city.trim() || "Dhaka",
      description: description.trim(),
      amenities: amenitiesText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      pricePerHour: Math.round(Number(pricePerHour)),
      openHour,
      closeHour,
      imageUrl: trimmedImageUrl,
    };

    setSubmitting(true);
    try {
      if (isEdit && initialTurf) {
        await updateTurf(initialTurf.id, payload);
      } else {
        await createTurf(payload);
      }
      router.push("/owner/turfs");
    } catch (err) {
      setToast({
        variant: "error",
        message:
          err instanceof Error
            ? err.message
            : "Could not save turf. Please try again.",
      });
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!initialTurf) return;
    setDeleting(true);
    setToast(null);
    try {
      await deleteTurf(initialTurf.id);
      router.push("/owner/turfs");
    } catch {
      setToast({
        variant: "error",
        message: "Could not remove this turf. Please try again.",
      });
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  const inputBase =
    "h-11 w-full rounded-lg border bg-surface px-3.5 text-sm text-foreground placeholder:text-foreground-muted outline-none transition-colors focus:ring-2";
  const inputNormal =
    "border-border-strong focus:border-primary focus:ring-primary/15";
  const inputInvalid =
    "border-danger focus:border-danger focus:ring-danger/15";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/owner/turfs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground-secondary transition-colors hover:text-foreground"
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
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          Back to My turfs
        </Link>
        <h1 className="mt-3 font-heading text-3xl font-bold text-foreground">
          {isEdit ? "Edit turf" : "Add turf"}
        </h1>
        <p className="mt-1 text-sm text-foreground-secondary">
          {isEdit && initialTurf
            ? `Update venue details, hourly Taka pricing, and daily operating hours for ${initialTurf.name}.`
            : "Enter your venue details, hourly Taka rate, and operating hours to publish on TurfBook."}
        </p>
      </div>

      {toast && (
        <Toast
          variant={toast.variant}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}

      <form
        noValidate
        onSubmit={(event) => void handleSubmit(event)}
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-xs"
      >
        <div className="space-y-5 p-6 sm:p-7">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="turf-name"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Turf name
              </label>
              <input
                id="turf-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearFieldError("name");
                }}
                placeholder="Uttara Turf Arena"
                aria-invalid={Boolean(errors.name)}
                className={`${inputBase} ${errors.name ? inputInvalid : inputNormal}`}
              />
              {errors.name && (
                <p className="mt-1.5 text-xs font-medium text-danger">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="turf-sport"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Sport
              </label>
              <select
                id="turf-sport"
                value={sport}
                onChange={(e) => setSport(e.target.value as SportType)}
                className={`${inputBase} ${inputNormal}`}
              >
                {sportOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="turf-area"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Area
              </label>
              <input
                id="turf-area"
                type="text"
                value={area}
                onChange={(e) => {
                  setArea(e.target.value);
                  clearFieldError("area");
                }}
                placeholder="Uttara"
                aria-invalid={Boolean(errors.area)}
                className={`${inputBase} ${errors.area ? inputInvalid : inputNormal}`}
              />
              {errors.area && (
                <p className="mt-1.5 text-xs font-medium text-danger">
                  {errors.area}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="turf-city"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                City
              </label>
              <input
                id="turf-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Dhaka"
                className={`${inputBase} ${inputNormal}`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="turf-address"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Location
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
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-foreground-muted"
              >
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <input
                id="turf-address"
                type="text"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  clearFieldError("address");
                }}
                placeholder="Sector 11, Uttara, Dhaka"
                aria-invalid={Boolean(errors.address)}
                className={`${inputBase} pl-10 ${errors.address ? inputInvalid : inputNormal}`}
              />
            </div>
            {errors.address && (
              <p className="mt-1.5 text-xs font-medium text-danger">
                {errors.address}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="turf-description"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Description
            </label>
            <textarea
              id="turf-description"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                clearFieldError("description");
              }}
              placeholder="FIFA-grade artificial grass pitch with LED floodlights, shaded player bench, and filtered drinking water."
              aria-invalid={Boolean(errors.description)}
              className={`w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-muted outline-none transition-colors focus:ring-2 ${
                errors.description ? inputInvalid : inputNormal
              }`}
            />
            {errors.description ? (
              <p className="mt-1 text-xs font-medium text-danger">
                {errors.description}
              </p>
            ) : (
              <p className="mt-1 text-xs text-foreground-muted">
                Mention surface type, lighting, and available facilities.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="turf-amenities"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Amenities
            </label>
            <input
              id="turf-amenities"
              type="text"
              value={amenitiesText}
              onChange={(e) => setAmenitiesText(e.target.value)}
              placeholder="Floodlights, Parking, Changing Room, Drinking Water"
              className={`${inputBase} ${inputNormal}`}
            />
            <p className="mt-1 text-xs text-foreground-muted">
              Separate items with commas (optional).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="turf-price"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Price per hour (৳)
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-foreground-muted"
                >
                  ৳
                </span>
                <input
                  id="turf-price"
                  type="number"
                  min={500}
                  step={50}
                  value={pricePerHour}
                  onChange={(e) => {
                    setPricePerHour(e.target.value);
                    clearFieldError("pricePerHour");
                  }}
                  placeholder="2500"
                  aria-invalid={Boolean(errors.pricePerHour)}
                  className={`${inputBase} pl-8 ${
                    errors.pricePerHour ? inputInvalid : inputNormal
                  }`}
                />
              </div>
              {errors.pricePerHour && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-danger">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  {errors.pricePerHour}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="turf-open-hour"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Opening hour
              </label>
              <select
                id="turf-open-hour"
                value={openHour}
                onChange={(e) => {
                  setOpenHour(Number(e.target.value));
                  clearFieldError("closeHour");
                }}
                className={`${inputBase} ${inputNormal}`}
              >
                {hourOptions.slice(0, -1).map((hour) => (
                  <option key={hour} value={hour}>
                    {formatHour(hour)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="turf-close-hour"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Closing hour
              </label>
              <select
                id="turf-close-hour"
                value={closeHour}
                onChange={(e) => {
                  setCloseHour(Number(e.target.value));
                  clearFieldError("closeHour");
                }}
                aria-invalid={Boolean(errors.closeHour)}
                className={`${inputBase} ${
                  errors.closeHour ? inputInvalid : inputNormal
                }`}
              >
                {hourOptions.slice(1).map((hour) => (
                  <option key={hour} value={hour}>
                    {formatHour(hour)}
                  </option>
                ))}
              </select>
              {errors.closeHour && (
                <p className="mt-1.5 text-xs font-medium text-danger">
                  {errors.closeHour}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="turf-image"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Image URL
            </label>
            <input
              id="turf-image"
              type="url"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                clearFieldError("imageUrl");
              }}
              placeholder="https://images.unsplash.com/..."
              aria-invalid={Boolean(errors.imageUrl)}
              className={`${inputBase} ${errors.imageUrl ? inputInvalid : inputNormal}`}
            />
            {errors.imageUrl ? (
              <p className="mt-1.5 text-xs font-medium text-danger">
                {errors.imageUrl}
              </p>
            ) : (
              <p className="mt-1 text-xs text-foreground-muted">
                Landscape photo of your turf under daylight or floodlights.
              </p>
            )}

            <div className="mt-3">
              <p className="mb-2 text-xs font-medium text-foreground-muted">
                Live preview
              </p>
              {canPreviewImage ? (
                <img
                  src={trimmedImageUrl}
                  alt={name.trim() || "Turf preview"}
                  onError={() => setFailedPreviewUrl(trimmedImageUrl)}
                  className="h-52 w-full rounded-lg border border-border object-cover"
                />
              ) : (
                <div className="flex h-40 w-full items-center justify-center rounded-lg border border-dashed border-border-strong bg-background px-4 text-center text-xs text-foreground-muted">
                  {trimmedImageUrl && failedPreviewUrl === trimmedImageUrl
                    ? "Could not load image preview from this URL."
                    : "Paste a valid image URL above to see a live preview."}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-border bg-background/50 px-6 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
          <Link
            href="/owner/turfs"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-border-strong bg-surface px-5 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
          >
            {submitting
              ? "Saving..."
              : isEdit
                ? "Save changes"
                : "Save turf"}
          </button>
        </div>
      </form>

      {isEdit && initialTurf && (
        <section className="rounded-xl border border-danger-border bg-surface p-6 shadow-xs">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground">
                Delete this turf
              </h2>
              <p className="mt-1 text-sm text-foreground-secondary">
                Hide {initialTurf.name} from TurfBook listings. Existing
                bookings stay in your history.
              </p>
            </div>
            {confirmDelete ? (
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setConfirmDelete(false)}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-border-strong bg-surface px-4 text-sm font-medium text-foreground hover:bg-surface-muted disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void handleDelete()}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-danger px-4 text-sm font-medium text-white hover:bg-danger-fg disabled:opacity-60"
                >
                  {deleting ? "Deleting..." : "Confirm delete"}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex h-10 w-fit shrink-0 items-center justify-center rounded-lg bg-danger px-5 text-sm font-medium text-white transition-colors hover:bg-danger-fg"
              >
                Delete turf
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
