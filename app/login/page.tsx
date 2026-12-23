import { Suspense } from "react";
import AuthShell from "@/components/AuthShell";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <AuthShell
      headline="Your pitch, reserved on time."
      subtitle="Discover verified football, futsal, and box cricket turfs across Bangladesh with clear hourly Taka rates."
    >
      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-lg bg-surface-muted" />
        }
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
