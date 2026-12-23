import Link from "next/link";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import HeroSearch from "@/components/HeroSearch";
import Navbar from "@/components/Navbar";
import { EmptyState, TurfGridSkeleton } from "@/components/States";
import TurfCard from "@/components/TurfCard";
import { getFeaturedTurfs } from "@/lib/api";

const steps = [
  {
    title: "1. Pick your turf & sport",
    description:
      "Filter verified pitches by area, sport, lighting, and hourly rate.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
    ),
  },
  {
    title: "2. Choose an open hour",
    description:
      "Check real-time slot availability for tonight or the weekend.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    title: "3. Pay & play on time",
    description:
      "Lock your slot via bKash, Nagad, or card and get instant confirmation.",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
];

async function FeaturedTurfsList() {
  const featuredTurfs = await getFeaturedTurfs();
  if (featuredTurfs.length === 0) {
    return (
      <EmptyState
        title="No featured turfs yet"
        description="Browse all available venues to book your next match."
        actionLabel="Browse turfs"
        actionHref="/turfs"
      />
    );
  }
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {featuredTurfs.map((turf) => (
        <TurfCard key={turf.id} turf={turf} />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-slate-900">
          <img
            src="https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1600&q=80"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/75 to-slate-900/50"
          />
          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <h1 className="max-w-2xl font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Book your turf in minutes
            </h1>
            <p className="mt-4 max-w-xl text-base text-slate-200 sm:text-lg">
              Compare verified football, futsal, and box cricket pitches across
              Bangladesh with transparent hourly rates in Taka and instant slot
              confirmation.
            </p>
            <HeroSearch />
          </div>
        </section>

        {/* Featured turfs */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
                Featured turfs
              </h2>
              <p className="mt-1 text-sm text-foreground-secondary">
                Top-rated pitches ready for evening and weekend matches.
              </p>
            </div>
            <Link
              href="/turfs"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
            >
              Browse all turfs
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="mt-8">
            <Suspense fallback={<TurfGridSkeleton count={4} />}>
              <FeaturedTurfsList />
            </Suspense>
          </div>
        </section>

        {/* How it works */}
        <section className="border-y border-border bg-surface py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
              How it works
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
              {steps.map((step) => (
                <div key={step.title} className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-primary">
                    {step.icon}
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-semibold text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm text-foreground-secondary">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Owner CTA */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 rounded-xl bg-primary px-6 py-10 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-12">
            <div className="max-w-xl">
              <h2 className="font-heading text-2xl font-bold sm:text-3xl">
                Own a sports turf in Bangladesh?
              </h2>
              <p className="mt-2 text-sm text-green-100 sm:text-base">
                List your venue on TurfBook to fill off-peak hours, manage
                hourly bookings online, and receive verified payouts without
                phone tag.
              </p>
            </div>
            <Link
              href="/register?role=OWNER"
              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-surface px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft"
            >
              Register your turf
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
