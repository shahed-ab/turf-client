import Link from "next/link";
import type { SportType, Turf } from "@/lib/types";

const sportLabels: Record<SportType, string> = {
  FOOTBALL_7V7: "Football 7v7",
  FUTSAL: "Futsal",
  BOX_CRICKET: "Box Cricket",
  BADMINTON: "Badminton",
};

interface TurfCardProps {
  turf: Turf;
}

export default function TurfCard({ turf }: TurfCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xs transition-shadow hover:shadow-sm">
      <Link href={`/turfs/${turf.id}`} className="block overflow-hidden">
        <img
          src={turf.imageUrl}
          alt={turf.name}
          className="h-44 w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex rounded-full bg-primary-subtle px-2.5 py-0.5 text-xs font-medium text-primary-foreground">
            {sportLabels[turf.sport]}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-foreground">
            <span aria-hidden="true" className="text-amber-500">
              ★
            </span>
            {turf.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="mt-3 font-heading text-base font-semibold text-foreground">
          <Link href={`/turfs/${turf.id}`} className="hover:text-primary">
            {turf.name}
          </Link>
        </h3>

        <p className="mb-4 mt-1 flex items-center gap-1 text-sm text-foreground-secondary">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0 text-foreground-muted"
            aria-hidden="true"
          >
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span className="truncate">{turf.address}</span>
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-border pt-3.5">
          <p className="text-base font-bold text-foreground">
            ৳{turf.pricePerHour.toLocaleString("en-IN")}
            <span className="text-xs font-normal text-foreground-muted">
              /hr
            </span>
          </p>
          <Link
            href={`/turfs/${turf.id}`}
            className="text-sm font-medium text-primary transition-colors hover:text-primary-hover"
          >
            Book slot
          </Link>
        </div>
      </div>
    </article>
  );
}
