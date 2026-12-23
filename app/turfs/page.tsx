import { Suspense } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { TurfGridSkeleton } from "@/components/States";
import TurfListingClient from "@/components/TurfListingClient";

export default function TurfsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-bold text-foreground">
          Browse sports turfs
        </h1>
        <p className="mt-1.5 text-sm text-foreground-secondary">
          Find verified hourly pitches across Dhaka with transparent Taka (৳)
          pricing.
        </p>

        <div className="mt-6">
          <Suspense fallback={<TurfGridSkeleton count={6} />}>
            <TurfListingClient />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
