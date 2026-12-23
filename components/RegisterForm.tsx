"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { EyeIcon, GoogleIcon } from "@/components/AuthShell";
import { Toast } from "@/components/States";
import { register } from "@/lib/api";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
}

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole =
    searchParams.get("role")?.toUpperCase() === "OWNER" ? "OWNER" : "PLAYER";

  const [role, setRole] = useState<"PLAYER" | "OWNER">(initialRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [googleNotice, setGoogleNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function clearError(field: keyof FieldErrors) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function validate(): boolean {
    const errors: FieldErrors = {};
    if (name.trim().length < 2) {
      errors.name = "Enter your full name";
    }
    if (!emailRegex.test(email.trim())) {
      errors.email = "Enter a valid email address (e.g. tanvir@example.com)";
    }
    if (phone.trim().length < 7) {
      errors.phone = "Enter a valid phone number";
    }
    if (password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }
    if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setGoogleNotice(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await register({
        name,
        email,
        phone,
        password,
        role,
      });
      router.push(user.role === "OWNER" ? "/owner" : "/player");
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Could not create account. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">
        Create an account
      </h1>
      <p className="mt-1.5 text-sm text-foreground-secondary">
        Choose your account type and enter your details below.
      </p>

      {formError && (
        <Toast
          variant="error"
          message={formError}
          onClose={() => setFormError(null)}
          className="mt-5"
        />
      )}

      {googleNotice && (
        <Toast
          variant="success"
          message={googleNotice}
          onClose={() => setGoogleNotice(null)}
          className="mt-5"
        />
      )}

      <form
        noValidate
        onSubmit={(e) => void handleSubmit(e)}
        className="mt-6 space-y-4"
      >
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-foreground">
            Account type
          </legend>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("PLAYER")}
              aria-pressed={role === "PLAYER"}
              className={`rounded-xl border p-3.5 text-left transition-colors ${
                role === "PLAYER"
                  ? "border-primary bg-primary-soft/60 ring-1 ring-primary"
                  : "border-border-strong bg-surface hover:bg-surface-muted"
              }`}
            >
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
                  role === "PLAYER"
                    ? "bg-primary text-white"
                    : "bg-surface-muted text-foreground-secondary"
                }`}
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
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 7l3.2 2.3-1.2 3.7H10L8.8 9.3 12 7z" />
                </svg>
              </span>
              <p className="mt-2.5 text-sm font-semibold text-foreground">
                I want to play
              </p>
              <p className="text-xs text-foreground-muted">Book hourly turfs</p>
            </button>

            <button
              type="button"
              onClick={() => setRole("OWNER")}
              aria-pressed={role === "OWNER"}
              className={`rounded-xl border p-3.5 text-left transition-colors ${
                role === "OWNER"
                  ? "border-primary bg-primary-soft/60 ring-1 ring-primary"
                  : "border-border-strong bg-surface hover:bg-surface-muted"
              }`}
            >
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
                  role === "OWNER"
                    ? "bg-primary text-white"
                    : "bg-surface-muted text-foreground-secondary"
                }`}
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
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </span>
              <p className="mt-2.5 text-sm font-semibold text-foreground">
                I own a turf
              </p>
              <p className="text-xs text-foreground-muted">
                List &amp; manage slots
              </p>
            </button>
          </div>
        </fieldset>

        <div>
          <label
            htmlFor="reg-name"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Full name
          </label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError("name");
            }}
            aria-invalid={Boolean(fieldErrors.name)}
            placeholder="Tanvir Ahmed"
            className={`h-11 w-full rounded-lg border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 ${
              fieldErrors.name
                ? "border-danger focus:border-danger focus:ring-danger/20"
                : "border-border-strong focus:border-primary focus:ring-primary/20"
            }`}
          />
          {fieldErrors.name && (
            <p className="mt-1.5 text-xs text-danger">{fieldErrors.name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Email address
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearError("email");
            }}
            aria-invalid={Boolean(fieldErrors.email)}
            placeholder="tanvir@example.com"
            className={`h-11 w-full rounded-lg border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 ${
              fieldErrors.email
                ? "border-danger focus:border-danger focus:ring-danger/20"
                : "border-border-strong focus:border-primary focus:ring-primary/20"
            }`}
          />
          {fieldErrors.email && (
            <p className="mt-1.5 text-xs text-danger">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-phone"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Phone number
          </label>
          <input
            id="reg-phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearError("phone");
            }}
            aria-invalid={Boolean(fieldErrors.phone)}
            placeholder="01711-234567"
            className={`h-11 w-full rounded-lg border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 ${
              fieldErrors.phone
                ? "border-danger focus:border-danger focus:ring-danger/20"
                : "border-border-strong focus:border-primary focus:ring-primary/20"
            }`}
          />
          {fieldErrors.phone && (
            <p className="mt-1.5 text-xs text-danger">{fieldErrors.phone}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearError("password");
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              placeholder="At least 6 characters"
              className={`h-11 w-full rounded-lg border bg-surface pl-3 pr-10 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 ${
                fieldErrors.password
                  ? "border-danger focus:border-danger focus:ring-danger/20"
                  : "border-border-strong focus:border-primary focus:ring-primary/20"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-foreground-muted hover:text-foreground"
            >
              <EyeIcon visible={showPassword} />
            </button>
          </div>
          {fieldErrors.password && (
            <p className="mt-1.5 text-xs text-danger">{fieldErrors.password}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-confirm"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Confirm password
          </label>
          <div className="relative">
            <input
              id="reg-confirm"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearError("confirmPassword");
              }}
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              placeholder="Re-enter your password"
              className={`h-11 w-full rounded-lg border bg-surface pl-3 pr-10 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 ${
                fieldErrors.confirmPassword
                  ? "border-danger focus:border-danger focus:ring-danger/20"
                  : "border-border-strong focus:border-primary focus:ring-primary/20"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-foreground-muted hover:text-foreground"
            >
              <EyeIcon visible={showConfirm} />
            </button>
          </div>
          {fieldErrors.confirmPassword && (
            <p className="mt-1.5 text-xs text-danger">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="h-11 w-full rounded-lg bg-primary text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-foreground-muted">
        <span className="h-px flex-1 bg-border" />
        <span>or</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <button
        type="button"
        onClick={() =>
          setGoogleNotice(
            "Google login will connect to the backend in Phase 3."
          )
        }
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-border-strong bg-surface text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
      >
        <GoogleIcon />
        Continue with Google
      </button>

      <p className="mt-6 text-center text-sm text-foreground-secondary">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary hover:text-primary-hover"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
