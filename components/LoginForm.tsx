"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { EyeIcon, GoogleIcon } from "@/components/AuthShell";
import { Toast } from "@/components/States";
import { login } from "@/lib/api";
import type { Role } from "@/lib/types";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const roleHome: Record<Role, string> = {
  PLAYER: "/player",
  OWNER: "/owner",
  ADMIN: "/admin",
};

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [googleNotice, setGoogleNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function validate(): boolean {
    const errors: { email?: string; password?: string } = {};
    if (!emailRegex.test(email.trim())) {
      errors.email = "Enter a valid email address (e.g. tanvir@example.com)";
    }
    if (!password) {
      errors.password = "Enter your password";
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
      const user = await login({ email, password });
      const safeNext =
        nextPath && nextPath.startsWith("/") ? nextPath : roleHome[user.role];
      router.push(safeNext);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Could not log in. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const isBlocked = formError?.toLowerCase().includes("blocked") ?? false;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">
        Log in to TurfBook
      </h1>
      <p className="mt-1.5 text-sm text-foreground-secondary">
        Enter your email and password to manage your turf bookings.
      </p>

      {formError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-surface p-4 text-sm"
        >
          <svg
            width="18"
            height="18"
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
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
          </svg>
          <div>
            <p className="font-semibold text-danger-fg">
              {isBlocked ? "Your account is blocked" : "Login failed"}
            </p>
            <p className="mt-0.5 text-xs text-danger-fg/90">{formError}</p>
          </div>
        </div>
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
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            aria-invalid={Boolean(fieldErrors.email)}
            placeholder="tanvir@turfbook.bd"
            className={`h-11 w-full rounded-lg border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 ${
              fieldErrors.email
                ? "border-danger focus:border-danger focus:ring-danger/20"
                : "border-border-strong focus:border-primary focus:ring-primary/20"
            }`}
          />
          {fieldErrors.email && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-danger">
              <span aria-hidden="true">!</span>
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="text-sm font-medium text-foreground"
            >
              Password
            </label>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              aria-invalid={Boolean(fieldErrors.password)}
              placeholder="Enter your password"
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
            <p className="mt-1.5 flex items-center gap-1 text-xs text-danger">
              <span aria-hidden="true">!</span>
              {fieldErrors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="h-11 w-full rounded-lg bg-primary text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {submitting ? "Logging in..." : "Login"}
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
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-primary hover:text-primary-hover"
        >
          Register
        </Link>
      </p>
    </div>
  );
}
