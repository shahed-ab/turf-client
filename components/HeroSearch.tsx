"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { SportType } from "@/lib/types";

const sportOptions: { value: SportType | "ALL"; label: string }[] = [
  { value: "ALL", label: "All sports" },
  { value: "FOOTBALL_7V7", label: "Football 7v7" },
  { value: "FUTSAL", label: "Futsal" },
  { value: "BOX_CRICKET", label: "Box Cricket" },
  { value: "BADMINTON", label: "Badminton" },
];

export default function HeroSearch() {
  const router = useRouter();
  const [sport, setSport] = useState<SportType | "ALL">("ALL");
  const [location, setLocation] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (sport !== "ALL") {
      params.set("sport", sport);
    }
    if (location.trim()) {
      params.set("search", location.trim());
    }
    const query = params.toString();
    router.push(query ? `/turfs?${query}` : "/turfs");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 flex max-w-3xl flex-col gap-3 rounded-xl bg-surface p-3 shadow-sm sm:flex-row sm:items-end sm:gap-3 sm:p-4"
    >
      <div className="sm:w-48">
        <label
          htmlFor="hero-sport"
          className="mb-1 block text-xs font-medium text-foreground-muted"
        >
          Sport
        </label>
        <div className="relative">
          <select
            id="hero-sport"
            value={sport}
            onChange={(e) => setSport(e.target.value as SportType | "ALL")}
            className="h-11 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {sportOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex-1">
        <label
          htmlFor="hero-location"
          className="mb-1 block text-xs font-medium text-foreground-muted"
        >
          Location
        </label>
        <input
          id="hero-location"
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Dhanmondi, Gulshan, Uttara, Banani..."
          className="h-11 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <button
        type="submit"
        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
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
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        Search
      </button>
    </form>
  );
}
