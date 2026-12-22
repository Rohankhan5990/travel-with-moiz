"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, Heart, Mic, MicOff, Plus, Search, X } from "lucide-react";
import { TourCard } from "@/components/TourCard";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { tours } from "@/lib/tours";
import type { Tour } from "@/lib/tour-types";
import { TourCardImage } from "@/components/TourCardImage";
import { getTourStops, tidy } from "@/lib/destinations";
import { getTourCardImage, getTourCardTitle } from "@/lib/tour-card-images";
import { formatRs, getTourBasePrice, getTourDifficulty, parseDays, type Region } from "@/lib/tour-meta";
import { searchTours } from "@/lib/trip-match";
import { useWishlist } from "@/lib/traveler-prefs";
import { cn } from "@/lib/utils";

const regionFilters: Region[] = ["Hunza", "Skardu", "Kashmir", "Naran", "Swat", "Kumrat", "Fairy Meadows"];

const durationFilters = [
  { label: "Any length", min: 0, max: 99 },
  { label: "2 to 3 days", min: 2, max: 3 },
  { label: "4 to 5 days", min: 4, max: 5 },
  { label: "6 days or more", min: 6, max: 99 },
];

const BUDGET_MAX = 60000;
const COMPARE_LIMIT = 3;
const travelTypeFilters = ["Family", "Couple", "Group"] as const;
type TravelTypeFilter = (typeof travelTypeFilters)[number];
const subscribeToBrowserCapabilities = () => () => {};

/** Minimal typing for the Web Speech API (Chrome/Edge/Safari). */
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function getSpeechRecognition(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null) as (new () => SpeechRecognitionLike) | null;
}

const compareRows: { label: string; value: (tour: Tour) => React.ReactNode }[] = [
  { label: "Length", value: (t) => `${parseDays(t.duration)} days` },
  { label: "Per person", value: (t) => t.pricePerHead },
  { label: "Couple", value: (t) => t.couplePrice },
  { label: "Deluxe, per person", value: (t) => t.deluxePricePerHead ?? "Not offered" },
  { label: "Difficulty", value: (t) => getTourDifficulty(t) },
  { label: "Route", value: (t) => tidy(t.location) },
  { label: "Included", value: (t) => <CompareList items={t.included} /> },
  { label: "Not included", value: (t) => <CompareList items={t.excluded} /> },
  { label: "Departure", value: (t) => tidy(t.departureInfo) },
];

function CompareList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item) => (
        <li key={item}>{tidy(item)}</li>
      ))}
    </ul>
  );
}

/** Native dialog: traps focus, closes on Escape and hands focus back afterwards. */
function CompareDialog({ selected, onClose }: { selected: Tour[]; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    ref.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const labelCell =
    "sticky left-0 z-10 w-[7.75rem] bg-white pl-5 pr-3 text-left align-top font-semibold text-ink-soft sm:w-48 sm:pl-8";

  return (
    <dialog
      ref={ref}
      aria-labelledby="compare-title"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && ref.current?.close()}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[90dvh] w-full max-w-none overflow-hidden rounded-t-2xl bg-white text-ink shadow-lift backdrop:bg-ink-deep/70 open:flex open:flex-col sm:inset-0 sm:m-auto sm:h-fit sm:w-[min(68rem,calc(100vw-3rem))] sm:rounded-2xl"
    >
      <div className="flex items-center justify-between gap-4 border-b border-line py-4 pl-5 pr-4 sm:pl-8 sm:pr-6">
        <h2 id="compare-title" className="display text-2xl sm:text-3xl">
          Compare tours
        </h2>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Close comparison"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-ice transition-colors hover:bg-ink hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>

      {/* Focusable so arrow keys can scroll the table. */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="compare-title"
        data-lenis-prevent
        className="scrollbar-luxe min-h-0 flex-1 overflow-auto overscroll-contain pb-6 focus-visible:-outline-offset-4! sm:pb-8 sm:pr-5"
      >
        <table
          className="w-full table-fixed border-separate border-spacing-0"
          style={{ minWidth: `${7.75 + selected.length * 10.5}rem` }}
        >
          <thead>
            <tr>
              <td className={labelCell} />
              {selected.map((tour) => (
                <td key={tour.slug} className="px-2 pt-5 sm:px-3 sm:pt-6">
                  <span className="relative block aspect-[3/2] overflow-hidden rounded-xl bg-ice">
                    <TourCardImage src={getTourCardImage(tour)} alt="" sizes="20rem" />
                  </span>
                </td>
              ))}
            </tr>
            {/* Names stay in view while the rows scroll under them. */}
            <tr>
              <td className={cn(labelCell, "top-0 z-30")} />
              {selected.map((tour) => (
                <th
                  key={tour.slug}
                  scope="col"
                  className="sticky top-0 z-20 bg-white px-2 pb-4 pt-3 text-left align-top text-lg font-extrabold leading-tight tracking-tight sm:px-3 sm:text-xl"
                >
                  {getTourCardTitle(tour)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compareRows.map((row) => (
              <tr key={row.label}>
                <th scope="row" className={cn(labelCell, "border-t border-line py-3.5")}>
                  {row.label}
                </th>
                {selected.map((tour) => (
                  <td
                    key={tour.slug}
                    className={cn(
                      "border-t border-line px-2 py-3.5 align-top leading-relaxed sm:px-3",
                      row.label === "Per person" ? "text-xl font-extrabold" : "font-medium",
                    )}
                  >
                    {row.value(tour)}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td className={cn(labelCell, "border-t border-line")} />
              {selected.map((tour) => (
                <td key={tour.slug} className="border-t border-line px-2 pt-5 sm:px-3">
                  <WhatsAppButton message={tour.whatsappMessage} className="w-full px-3">
                    Book this
                  </WhatsAppButton>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </dialog>
  );
}

/** Filters carried over from the hero trip-finder / destination links. */
function filtersFromParams(params: URLSearchParams) {
  const regionParam = params.get("region");
  const daysParam = Number(params.get("days"));
  const groupParam = params.get("group");
  const budgetParam = Number(params.get("budget"));
  return {
    region: regionParam && regionFilters.includes(regionParam as Region) ? (regionParam as Region) : null,
    duration:
      // Skip "Any length": its range contains every number, so it would always win.
      durationFilters.slice(1).find((d) => daysParam >= d.min && daysParam <= d.max) ?? durationFilters[0],
    travelType: travelTypeFilters.find((type) => type === groupParam) ?? null,
    budget: budgetParam >= 10000 && budgetParam <= BUDGET_MAX ? budgetParam : BUDGET_MAX,
    query: params.get("q") ?? "",
  };
}

/** Filters that sit in the collapsed panel on phones. */
function hasDetailFilters(filters: ReturnType<typeof filtersFromParams>) {
  return Boolean(filters.travelType) || filters.duration !== durationFilters[0] || filters.budget < BUDGET_MAX;
}

export function TourExplorer() {
  const searchParams = useSearchParams();
  const reduceMotion = useReducedMotion();
  const { slugs: wishlist } = useWishlist();

  const initial = useMemo(() => filtersFromParams(searchParams), [searchParams]);
  const [query, setQuery] = useState(initial.query);
  const [region, setRegion] = useState<Region | null>(initial.region);
  const [duration, setDuration] = useState(initial.duration);
  const [budget, setBudget] = useState(initial.budget);
  const [travelType, setTravelType] = useState<TravelTypeFilter | null>(initial.travelType);
  const [savedOnly, setSavedOnly] = useState(false);
  const [compare, setCompare] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [showFilters, setShowFilters] = useState(() => hasDetailFilters(initial));
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const speechSupported = useSyncExternalStore(
    subscribeToBrowserCapabilities,
    () => getSpeechRecognition() !== null,
    () => false,
  );

  // Re-apply when the URL params change in place (e.g. footer destination links
  // clicked while already on /tours). Render-phase adjustment, not an effect.
  const [appliedParams, setAppliedParams] = useState(searchParams.toString());
  if (searchParams.toString() !== appliedParams) {
    setAppliedParams(searchParams.toString());
    setRegion(initial.region);
    setDuration(initial.duration);
    setBudget(initial.budget);
    setTravelType(initial.travelType);
    setQuery(initial.query);
    setSavedOnly(false);
    if (hasDetailFilters(initial)) setShowFilters(true);
  }

  const toggleVoice = () => {
    const Recognition = getSpeechRecognition();
    if (!Recognition) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const recognition = new Recognition();
    recognition.lang = "en-PK";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) setQuery(transcript);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const filtered = useMemo(() => {
    let result = searchTours(query, tours);
    if (region) result = result.filter((tour) => getTourStops(tour).includes(region));
    result = result.filter((tour) => {
      const days = parseDays(tour.duration);
      return days >= duration.min && days <= duration.max;
    });
    if (budget < BUDGET_MAX) {
      result = result.filter((tour) => {
        const price = getTourBasePrice(tour);
        return price === null || price <= budget;
      });
    }
    if (travelType) result = result.filter((tour) => tour.category.includes(travelType));
    if (savedOnly) result = result.filter((tour) => wishlist.includes(tour.slug));
    return result;
  }, [query, region, duration, budget, travelType, savedOnly, wishlist]);

  const compareTours = compare
    .map((slug) => tours.find((tour) => tour.slug === slug))
    .filter((tour): tour is Tour => Boolean(tour));

  const toggleCompare = (slug: string) => {
    setCompare((current) =>
      current.includes(slug)
        ? current.filter((s) => s !== slug)
        : current.length >= COMPARE_LIMIT
          ? current
          : [...current, slug],
    );
  };

  const detailCount =
    Number(Boolean(travelType)) + Number(duration !== durationFilters[0]) + Number(budget < BUDGET_MAX);
  const hasActiveFilters = Boolean(query || region || detailCount || savedOnly);

  const reset = () => {
    setQuery("");
    setRegion(null);
    setDuration(durationFilters[0]);
    setBudget(BUDGET_MAX);
    setTravelType(null);
    setSavedOnly(false);
  };

  return (
    <div id="explorer" className="scroll-mt-28">
      <div className="rounded-2xl border border-line bg-white p-4 shadow-lift sm:p-7">
        <div className="flex gap-2.5 sm:gap-3">
          <div className="flex h-14 min-w-0 flex-1 items-center rounded-full bg-ice pl-5 pr-1.5 ring-ink transition-shadow focus-within:ring-2">
            <Search className="h-5 w-5 shrink-0" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search tours"
              aria-label="Search tours"
              className="h-full min-w-0 flex-1 bg-transparent px-3 text-base font-medium outline-none placeholder:text-ink-soft sm:text-lg [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            ) : speechSupported ? (
              <button
                type="button"
                onClick={toggleVoice}
                aria-label={listening ? "Stop voice search" : "Search by voice"}
                className={cn(
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors",
                  listening ? "bg-signal text-white" : "text-ink hover:bg-white",
                )}
              >
                {listening ? <MicOff className="h-5 w-5" aria-hidden /> : <Mic className="h-5 w-5" aria-hidden />}
              </button>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => setSavedOnly((value) => !value)}
            aria-pressed={savedOnly}
            aria-label={`Saved tours only, ${wishlist.length} saved`}
            className="chip h-14 shrink-0 gap-2 px-[1.05rem] sm:px-6"
          >
            <Heart className={cn("h-5 w-5", savedOnly && "fill-current")} aria-hidden />
            <span className="hidden sm:inline">Saved</span>
            {wishlist.length > 0 ? <span className="tabular-nums">{wishlist.length}</span> : null}
          </button>
        </div>

        <div
          role="group"
          aria-label="Region"
          className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:mt-5 sm:flex-wrap sm:px-0"
        >
          <button
            type="button"
            onClick={() => setRegion(null)}
            aria-pressed={region === null}
            className="chip shrink-0"
          >
            All regions
          </button>
          {regionFilters.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setRegion(region === option ? null : option)}
              aria-pressed={region === option}
              className="chip shrink-0"
            >
              {option}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowFilters((value) => !value)}
          aria-expanded={showFilters}
          aria-controls="tour-filters"
          className="mt-3 flex min-h-12 w-full items-center justify-between px-1 font-bold sm:hidden"
        >
          <span>
            Travellers, length and budget
            {detailCount > 0 ? <span className="text-signal"> ({detailCount})</span> : null}
          </span>
          <ChevronDown className={cn("h-5 w-5 transition-transform", showFilters && "rotate-180")} aria-hidden />
        </button>

        <div
          id="tour-filters"
          className={cn(
            "mt-2 grid gap-6 border-t border-line pt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:pt-6 lg:grid-cols-[auto_auto_minmax(0,1fr)] lg:gap-10",
            !showFilters && "hidden",
          )}
        >
          <fieldset>
            <legend className="font-bold">Who is travelling</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {travelTypeFilters.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setTravelType(travelType === option ? null : option)}
                  aria-pressed={travelType === option}
                  className="chip"
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="font-bold">How long</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {durationFilters.map((option) => (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => setDuration(option)}
                  aria-pressed={duration === option}
                  className="chip"
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="block sm:col-span-2 lg:col-span-1">
            <span className="flex justify-between gap-3 font-bold">
              Budget per person
              <span className="whitespace-nowrap text-signal">
                {budget >= BUDGET_MAX ? "Any" : `Up to ${formatRs(budget)}`}
              </span>
            </span>
            <input
              type="range"
              min={10000}
              max={BUDGET_MAX}
              step={2500}
              value={budget}
              aria-valuetext={budget >= BUDGET_MAX ? "Any budget" : `Up to ${formatRs(budget)}`}
              onChange={(event) => setBudget(Number(event.target.value))}
              className="mt-3 h-11 w-full cursor-pointer"
            />
          </label>
        </div>
      </div>

      <div className="mt-10 flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-1 sm:mt-14">
        <p className="text-2xl font-extrabold tracking-tight" aria-live="polite">
          {filtered.length === tours.length
            ? `All ${tours.length} tours`
            : `${filtered.length} of ${tours.length} tours`}
        </p>
        {hasActiveFilters ? (
          <button type="button" onClick={reset} className="inline-flex min-h-11 items-center font-bold text-signal">
            <span className="link">Clear filters</span>
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5 rounded-2xl bg-ice px-6 py-14 sm:px-12 sm:py-20">
          <h2 className="display max-w-[16ch] text-[2.5rem] sm:text-5xl">
            {savedOnly && wishlist.length === 0 ? "You have not saved a tour yet" : "No tour fits all of that"}
          </h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-soft">
            {savedOnly && wishlist.length === 0
              ? "Tap the heart on any tour to keep it here."
              : "Clear a filter, or send us your dates and budget and ask about a custom trip."}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" onClick={reset} className="btn btn-primary">
              Show all tours
            </button>
            <WhatsAppButton message="Hi Travel With Moiz, I'm looking for a custom tour. Here's my plan:">
              Ask for a custom trip
            </WhatsAppButton>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((tour, index) => {
              const comparing = compare.includes(tour.slug);
              const full = !comparing && compare.length >= COMPARE_LIMIT;
              return (
                <motion.div
                  key={tour.slug}
                  layout={reduceMotion ? false : "position"}
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col"
                >
                  <div className="flex-1">
                    <TourCard tour={tour} priority={index === 0} />
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCompare(tour.slug)}
                    aria-pressed={comparing}
                    aria-label={`Compare ${getTourCardTitle(tour)}`}
                    disabled={full}
                    className="group mt-1.5 inline-flex min-h-11 items-center gap-2.5 self-start rounded-full px-1 font-semibold text-ink-soft transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-60 aria-pressed:text-ink"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg border-2 border-ink-soft transition-colors group-hover:border-ink group-aria-pressed:border-ink group-aria-pressed:bg-ink group-aria-pressed:text-white">
                      {comparing ? (
                        <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
                      ) : (
                        <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden />
                      )}
                    </span>
                    {comparing ? "Added to compare" : full ? "Three tours is the most" : "Compare"}
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
          <div className="flex flex-col justify-end rounded-2xl bg-ink p-6 text-white sm:mb-[3.125rem] sm:p-8">
            <h2 className="display max-w-[11ch] text-[2.5rem] lg:text-5xl">Want your own dates?</h2>
            <p className="mt-4 max-w-sm text-lg leading-relaxed text-white/85">
              Ask for a private trip with your own group, route and hotel class.
            </p>
            <WhatsAppButton
              tone="white"
              message="Hi Travel With Moiz, I'm looking for a custom tour. Here's my plan:"
              className="mt-7 self-start"
            >
              Plan a custom trip
            </WhatsAppButton>
          </div>
        </div>
      )}

      <AnimatePresence>
        {compareTours.length > 0 && (
          <motion.div
            initial={reduceMotion ? false : { y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduceMotion ? undefined : { y: 90, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] px-3 pb-3 sm:pb-5"
          >
            <div className="pointer-events-auto mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-full bg-white py-2 pl-6 pr-2 shadow-lift ring-2 ring-ink">
              <p className="min-w-0 truncate font-bold" aria-live="polite">
                {compareTours.length === 1 ? "Add one more" : `${compareTours.length} tours`}
                <span className="ml-3 hidden font-medium text-ink-soft sm:inline">
                  {compareTours.map((tour) => getTourCardTitle(tour).split(/,| and /)[0]).join(", ")}
                </span>
              </p>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCompare([])}
                  className="min-h-12 rounded-full px-4 font-semibold transition-colors hover:bg-ice"
                >
                  Clear
                </button>
                <button
                  type="button"
                  disabled={compareTours.length < 2}
                  onClick={() => setShowCompare(true)}
                  className="btn btn-primary disabled:pointer-events-none disabled:opacity-50"
                >
                  Compare
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showCompare && compareTours.length >= 2 ? (
        <CompareDialog selected={compareTours} onClose={() => setShowCompare(false)} />
      ) : null}
    </div>
  );
}
