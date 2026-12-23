import Link from "next/link";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { NotFoundState } from "@/components/States";
import TurfBookingPanel from "@/components/TurfBookingPanel";
import TurfReviewsSection from "@/components/TurfReviewsSection";
import { formatHour, getTurfById } from "@/lib/api";
import type { SportType } from "@/lib/types";

const sportLabels: Record<SportType, string> = {
  FOOTBALL_7V7: "Football 7v7",
  FUTSAL: "Futsal",
  BOX_CRICKET: "Box Cricket",
  BADMINTON: "Badminton",
};

interface TurfDetailsPageProps {
  params: Promise<{ id: string }>;
}

async function TurfDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const turf = await getTurfById(id);

  if (!turf) {
    return (
      <div className="mt-6">
        <NotFoundState
          title="Turf not found"
          description="This turf may have been removed or the link is incorrect."
        />
      </div>
    );
  }

  return (
    <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-6">
              <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-xs">
                <img
                  src={turf.imageUrl}
                  alt={turf.name}
                  className="h-72 w-full object-cover sm:h-96"
                />
              </div>

              <section className="rounded-xl border border-border bg-surface p-6 shadow-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex rounded-full bg-primary-subtle px-2.5 py-0.5 text-xs font-medium text-primary-foreground">
                    {sportLabels[turf.sport]}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm text-foreground-secondary">
                    <span aria-hidden="true" className="text-amber-500">
                      ★
                    </span>
                    <span className="font-semibold text-foreground">
                      {turf.rating.toFixed(1)}
                    </span>
                    ({turf.reviewCount} reviews)
                  </span>
                </div>

                <h1 className="mt-3 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                  {turf.name}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-foreground-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-foreground-muted"
                      aria-hidden="true"
                    >
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {turf.address}, {turf.city}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-foreground-muted"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    Open daily · {formatHour(turf.openHour)} –{" "}
                    {formatHour(turf.closeHour)}
                  </span>
                </div>

                <p className="mt-5 border-t border-border pt-5 text-sm leading-relaxed text-foreground-secondary">
                  {turf.description}
                </p>

                {turf.amenities.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {turf.amenities.map((amenity) => (
                      <span
                        key={amenity}
                        className="rounded-lg border border-border bg-background px-3 py-1 text-xs font-medium text-foreground-secondary"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                )}
              </section>

              <TurfReviewsSection
                turfId={turf.id}
                initialRating={turf.rating}
                initialReviewCount={turf.reviewCount}
              />
            </div>

            <TurfBookingPanel turf={turf} />
          </div>
  );
}

export default function TurfDetailsPage({ params }: TurfDetailsPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/turfs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground-secondary transition-colors hover:text-foreground"
        >
          <span aria-hidden="true">←</span>
          Back to browse turfs
        </Link>

        <Suspense
          fallback={
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
              <div className="h-96 animate-pulse rounded-xl bg-surface-muted" />
              <div className="h-80 animate-pulse rounded-xl bg-surface-muted" />
            </div>
          }
        >
          <TurfDetailsContent params={params} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
