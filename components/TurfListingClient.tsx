"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, TurfGridSkeleton } from "@/components/States";
import TurfCard from "@/components/TurfCard";
import { getTurfs } from "@/lib/api";
import type { PaginatedResult, SportType, Turf, TurfSort } from "@/lib/types";

type PriceRangeKey = "any" | "under_2000" | "2000_2800" | "above_2800";

const sportOptions: { value: SportType | "ALL"; label: string }[] = [
  { value: "ALL", label: "All sports" },
  { value: "FOOTBALL_7V7", label: "Football 7v7" },
  { value: "FUTSAL", label: "Futsal" },
  { value: "BOX_CRICKET", label: "Box Cricket" },
  { value: "BADMINTON", label: "Badminton" },
];

const locationOptions = [
  "",
  "Dhanmondi",
  "Gulshan",
  "Banani",
  "Uttara",
  "Mirpur",
  "Bashundhara",
];

const priceRangeOptions: {
  key: PriceRangeKey;
  label: string;
  min?: number;
  max?: number;
}[] = [
  { key: "any", label: "Any price" },
  { key: "under_2000", label: "Under ৳2,000", max: 1999 },
  { key: "2000_2800", label: "৳2,000 – ৳2,800", min: 2000, max: 2800 },
  { key: "above_2800", label: "Above ৳2,800", min: 2801 },
];

const sortOptions: { value: TurfSort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "rating_desc", label: "Highest rated" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

const PAGE_SIZE = 6;

export default function TurfListingClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialSearch = searchParams.get("search") ?? "";
  const initialSport = (searchParams.get("sport") as SportType | "ALL") || "ALL";
  const initialArea = searchParams.get("area") ?? "";
  const initialPrice = (searchParams.get("price") as PriceRangeKey) || "any";
  const initialSort = (searchParams.get("sort") as TurfSort) || "featured";
  const initialPage = Number(searchParams.get("page") || "1") || 1;

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [search, setSearch] = useState(initialSearch);
  const [sport, setSport] = useState<SportType | "ALL">(initialSport);
  const [area, setArea] = useState(initialArea);
  const [priceKey, setPriceKey] = useState<PriceRangeKey>(initialPrice);
  const [sort, setSort] = useState<TurfSort>(initialSort);
  const [page, setPage] = useState(initialPage);

  const [result, setResult] = useState<PaginatedResult<Turf> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncUrl = useCallback(
    (next: {
      search: string;
      sport: SportType | "ALL";
      area: string;
      price: PriceRangeKey;
      sort: TurfSort;
      page: number;
    }) => {
      const params = new URLSearchParams();
      if (next.search.trim()) params.set("search", next.search.trim());
      if (next.sport !== "ALL") params.set("sport", next.sport);
      if (next.area) params.set("area", next.area);
      if (next.price !== "any") params.set("price", next.price);
      if (next.sort !== "featured") params.set("sort", next.sort);
      if (next.page > 1) params.set("page", String(next.page));
      const query = params.toString();
      router.replace(query ? `/turfs?${query}` : "/turfs", { scroll: false });
    },
    [router]
  );

  const fetchTurfs = useCallback(async () => {
    setLoading(true);
    setError(null);
    const range = priceRangeOptions.find((item) => item.key === priceKey);
    try {
      const data = await getTurfs({
        search,
        sport,
        area,
        minPrice: range?.min,
        maxPrice: range?.max,
        sort,
        page,
        pageSize: PAGE_SIZE,
      });
      setResult(data);
    } catch {
      setError("Could not load turfs. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [search, sport, area, priceKey, sort, page]);

  useEffect(() => {
    let active = true;
    const range = priceRangeOptions.find((item) => item.key === priceKey);
    getTurfs({
      search,
      sport,
      area,
      minPrice: range?.min,
      maxPrice: range?.max,
      sort,
      page,
      pageSize: PAGE_SIZE,
    })
      .then((data) => {
        if (!active) return;
        setResult(data);
        setError(null);
      })
      .catch(() => {
        if (active) setError("Could not load turfs. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, sport, area, priceKey, sort, page]);

  useEffect(() => {
    syncUrl({ search, sport, area, price: priceKey, sort, page });
  }, [search, sport, area, priceKey, sort, page, syncUrl]);

  useEffect(() => {
    if (searchInput === search) return;
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput, search]);

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setSport("ALL");
    setArea("");
    setPriceKey("any");
    setSort("featured");
    setPage(1);
  }

  return (
    <div>
      {/* Search and sort bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-3 shadow-xs sm:flex-row sm:items-center sm:p-4">
        <div className="relative flex-1">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by turf name or area (e.g. Dhanmondi, Gulshan)..."
            aria-label="Search turfs"
            className="h-11 w-full rounded-lg border border-border-strong bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-foreground-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex items-center gap-2 sm:shrink-0">
          <label
            htmlFor="turf-sort"
            className="text-sm font-medium text-foreground-secondary"
          >
            Sort by
          </label>
          <select
            id="turf-sort"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as TurfSort);
              setPage(1);
            }}
            className="h-11 rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filters + grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="h-fit rounded-xl border border-border bg-surface p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Filters
            </h2>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-primary transition-colors hover:text-primary-hover"
            >
              Clear all
            </button>
          </div>

          <fieldset className="mt-5">
            <legend className="text-sm font-semibold text-foreground">
              Sport
            </legend>
            <div className="mt-2.5 space-y-2">
              {sportOptions.map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground-secondary hover:text-foreground"
                >
                  <input
                    type="radio"
                    name="sport"
                    checked={sport === option.value}
                    onChange={() => {
                      setSport(option.value);
                      setPage(1);
                    }}
                    className="h-4 w-4 accent-primary"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="text-sm font-semibold text-foreground">
              Location
            </legend>
            <div className="mt-2.5 space-y-2">
              {locationOptions.map((loc) => (
                <label
                  key={loc || "all"}
                  className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground-secondary hover:text-foreground"
                >
                  <input
                    type="radio"
                    name="location"
                    checked={area === loc}
                    onChange={() => {
                      setArea(loc);
                      setPage(1);
                    }}
                    className="h-4 w-4 accent-primary"
                  />
                  {loc || "All areas"}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="text-sm font-semibold text-foreground">
              Price range (per hour)
            </legend>
            <div className="mt-2.5 space-y-2">
              {priceRangeOptions.map((option) => (
                <label
                  key={option.key}
                  className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground-secondary hover:text-foreground"
                >
                  <input
                    type="radio"
                    name="priceRange"
                    checked={priceKey === option.key}
                    onChange={() => {
                      setPriceKey(option.key);
                      setPage(1);
                    }}
                    className="h-4 w-4 accent-primary"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
        </aside>

        <div>
          {!loading && result && (
            <p className="mb-4 text-sm text-foreground-secondary">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {result.items.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
                {result.total}
              </span>{" "}
              {result.total === 1 ? "turf" : "turfs"}
            </p>
          )}

          {loading ? (
            <TurfGridSkeleton count={6} />
          ) : error ? (
            <ErrorState
              title="Couldn't load turfs"
              description={error}
              onRetry={() => void fetchTurfs()}
            />
          ) : !result || result.items.length === 0 ? (
            <EmptyState
              title="No matching turfs"
              description="Try adjusting your search, location, sport, or price filter."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((turf) => (
                  <TurfCard key={turf.id} turf={turf} />
                ))}
              </div>

              {result.totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-8 flex items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={result.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    ‹ Previous
                  </button>

                  {Array.from({ length: result.totalPages }).map((_, idx) => {
                    const pageNumber = idx + 1;
                    const active = pageNumber === result.page;
                    return (
                      <button
                        key={pageNumber}
                        type="button"
                        aria-current={active ? "page" : undefined}
                        onClick={() => setPage(pageNumber)}
                        className={`h-9 w-9 rounded-lg text-sm font-medium transition-colors ${
                          active
                            ? "bg-primary text-white"
                            : "border border-border-strong bg-surface text-foreground hover:bg-surface-muted"
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={result.page >= result.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(result.totalPages, p + 1))
                    }
                    className="rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next ›
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
