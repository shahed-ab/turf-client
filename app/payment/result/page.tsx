import { Suspense } from "react";
import { BrandLogo } from "@/components/Navbar";
import PaymentResultClient from "@/components/PaymentResultClient";

export default function PaymentResultPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo />
          <span className="text-sm text-foreground-secondary">
            SSLCommerz Checkout
          </span>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="h-80 w-full max-w-lg animate-pulse rounded-xl border border-border bg-surface" />
          }
        >
          <PaymentResultClient />
        </Suspense>
      </main>

      <footer className="border-t border-border bg-surface py-5 text-center text-xs text-foreground-muted">
        © 2026 TurfBook Bangladesh. Secured by SSLCommerz.
      </footer>
    </div>
  );
}
