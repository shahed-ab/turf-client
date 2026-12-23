import { Suspense } from "react";
import AuthShell from "@/components/AuthShell";
import RegisterForm from "@/components/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthShell
      headline="Join players & turf owners across Bangladesh."
      subtitle="Book evening 7v7 matches in seconds or list your turf venue with real-time slot management."
    >
      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-lg bg-surface-muted" />
        }
      >
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
