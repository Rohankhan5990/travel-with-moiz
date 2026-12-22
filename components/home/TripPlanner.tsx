"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { TourCardImage } from "@/components/TourCardImage";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { getTourCardImage, getTourCardTitle } from "@/lib/tour-card-images";
import { formatTourDurationBadge } from "@/lib/tour-duration";
import type { Tour } from "@/lib/tour-types";
import { tours } from "@/lib/tours";
import { matchTours, type TravelerType } from "@/lib/trip-match";

const travelerOptions: TravelerType[] = ["Family", "Couple", "Friends", "Solo", "Corporate"];

const interests = ["Lakes", "Trekking", "Snow peaks", "Forts and culture", "Easy walking"];

const rangeClass =
  "mt-1 h-11 w-full cursor-pointer appearance-none bg-transparent focus-visible:rounded-lg " +
  "[&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[image:var(--track)] " +
  "[&::-webkit-slider-thumb]:-mt-[0.6875rem] [&::-webkit-slider-thumb]:h-7 [&::-webkit-slider-thumb]:w-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[7px] [&::-webkit-slider-thumb]:border-ink [&::-webkit-slider-thumb]:bg-white " +
  "[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[image:var(--track)] " +
  "[&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[7px] [&::-moz-range-thumb]:border-ink [&::-moz-range-thumb]:bg-white";

function Slider({
  id,
  label,
  output,
  value,
  onChange,
  ...range
}: {
  id: string;
  label: string;
  output: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
}) {
  const filled = ((value - range.min) / (range.max - range.min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-bold text-ink">
          {label}
        </label>
        <output htmlFor={id} className="text-xl font-extrabold tracking-tight text-ink">
          {output}
        </output>
      </div>
      <input
        id={id}
        type="range"
        value={value}
        aria-valuetext={output}
        onChange={(event) => onChange(Number(event.target.value))}
        className={rangeClass}
        style={{ "--track": `linear-gradient(90deg, var(--ink) ${filled}%, var(--line) ${filled}%)` } as CSSProperties}
        {...range}
      />
    </div>
  );
}

function Facts({ tour }: { tour: Tour }) {
  return (
    <>
      <span className="block">{formatTourDurationBadge(tour.duration).replace(" - ", ", ").toLowerCase()}</span>
      <span className="block">
        <span className="font-bold text-ink">{tour.pricePerHead}</span> per person
      </span>
    </>
  );
}

/** Matches update as the visitor changes the brief; nothing is sent anywhere. */
export function TripPlanner() {
  const [travelers, setTravelers] = useState<TravelerType>("Family");
  const [days, setDays] = useState(5);
  const [budget, setBudget] = useState(35000);
  const [picked, setPicked] = useState<string[]>([]);

  const [best, ...others] = useMemo(
    () => matchTours({ travelers, days, budget, vibe: picked.join(", ") }, tours).slice(0, 3),
    [travelers, days, budget, picked],
  );

  const toggle = (interest: string) =>
    setPicked((current) =>
      current.includes(interest) ? current.filter((item) => item !== interest) : [...current, interest],
    );

  // The filters on /tours know Family, Couple and Group.
  const group = travelers === "Family" || travelers === "Couple" ? travelers : travelers === "Solo" ? "" : "Group";
  const filters = new URLSearchParams({ days: String(days), budget: String(budget), ...(group && { group }) });

  return (
    <section id="trip-planner" className="scroll-mt-16 bg-ice px-4 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          title="Find the trip that fits"
          text={`Set your plan and see the three closest of our ${tours.length} tours.`}
        />

        <div className="mt-10 grid gap-5 sm:mt-8 lg:grid-cols-[5fr_7fr]">
          <div className="flex flex-col gap-6 rounded-2xl bg-white p-5 sm:p-6">
            <fieldset>
              <legend className="font-bold text-ink">Who is travelling</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {travelerOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setTravelers(option)}
                    aria-pressed={travelers === option}
                    className="chip"
                  >
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>

            <Slider id="trip-days" label="Trip length" output={`${days} days`} value={days} onChange={setDays} min={2} max={8} />
            <Slider
              id="trip-budget"
              label="Budget per person"
              output={`Rs. ${budget.toLocaleString("en-PK")}`}
              value={budget}
              onChange={setBudget}
              min={10000}
              max={60000}
              step={2500}
            />

            <fieldset>
              <legend className="font-bold text-ink">What you want to see (optional)</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {interests.map((interest) => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggle(interest)}
                    aria-pressed={picked.includes(interest)}
                    className="chip"
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <p aria-live="polite" className="sr-only">
              Closest match: {getTourCardTitle(best.tour)}
            </p>
            <article className="group grid overflow-hidden rounded-2xl bg-white sm:col-span-2 sm:grid-cols-2">
              <div className="relative min-h-56 overflow-hidden bg-ice sm:min-h-64">
                <TourCardImage key={best.tour.slug} src={getTourCardImage(best.tour)} alt="" sizes="(min-width: 640px) 32rem, 90vw" />
              </div>
              <div className="flex flex-col p-5 sm:p-6">
                <p className="font-bold text-signal">Closest match</p>
                <h3 className="mt-1.5 text-balance text-2xl font-extrabold leading-[1.08] tracking-[-0.035em] text-ink">
                  <Link href={`/tours/${best.tour.slug}`} className="transition-colors hover:text-signal">
                    {getTourCardTitle(best.tour)}
                  </Link>
                </h3>
                <p className="mt-2.5 text-ink-soft"><Facts tour={best.tour} /></p>
                <ul className="mt-4 grid gap-2 text-[0.9375rem] leading-snug text-ink">
                  {best.reasons.map((reason) => (
                    <li key={reason} className="flex gap-2">
                      <Check className="mt-px h-4.5 w-4.5 shrink-0 text-lake-deep" strokeWidth={2.75} aria-hidden />
                      {reason.replace(" — ", ", ")}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex gap-2.5 pt-6">
                  <Link href={`/tours/${best.tour.slug}`} className="btn btn-primary flex-1">
                    View tour
                  </Link>
                  <WhatsAppButton message={best.tour.whatsappMessage} className="w-12 shrink-0 px-0">
                    <span className="sr-only">Book {getTourCardTitle(best.tour)} on WhatsApp</span>
                  </WhatsAppButton>
                </div>
              </div>
            </article>

            {others.map(({ tour }) => (
              <Link
                key={tour.slug}
                href={`/tours/${tour.slug}`}
                className="group flex items-center gap-4 rounded-2xl bg-white p-3 pr-5 transition-shadow duration-300 hover:shadow-lift"
              >
                <span className="relative block h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-ice">
                  <TourCardImage src={getTourCardImage(tour)} alt="" sizes="10rem" />
                </span>
                <span>
                  <span className="block text-lg font-extrabold leading-tight tracking-tight text-ink transition-colors group-hover:text-signal">
                    {getTourCardTitle(tour)}
                  </span>
                  <span className="mt-1.5 block text-[0.9375rem] leading-snug text-ink-soft"><Facts tour={tour} /></span>
                </span>
              </Link>
            ))}
          </div>
        </div>

        <Link href={`/tours?${filters}#explorer`} className="btn btn-outline mt-8">
          Open these choices in all tours <ArrowRight className="h-5 w-5" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
