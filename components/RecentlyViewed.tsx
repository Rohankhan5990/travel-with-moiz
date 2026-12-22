"use client";

import Link from "next/link";
import { TourCardImage } from "@/components/TourCardImage";
import { tours } from "@/lib/tours";
import { getTourCardImage, getTourCardTitle } from "@/lib/tour-card-images";
import { formatTourDurationBadge } from "@/lib/tour-duration";
import { useRecentlyViewed } from "@/lib/traveler-prefs";

/** Compact rail of recently opened tours. Renders nothing until there is history. */
export function RecentlyViewed() {
  const slugs = useRecentlyViewed();
  const recent = slugs
    .map((slug) => tours.find((tour) => tour.slug === slug))
    .filter((tour): tour is NonNullable<typeof tour> => Boolean(tour))
    .slice(0, 4);

  if (recent.length === 0) return null;

  return (
    <section className="px-4 pb-4 pt-10">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-2xl font-extrabold tracking-tight text-ink">Tours you looked at</h2>
        <div className="no-scrollbar scroll-rail mt-5 snap-x gap-4 pb-2">
          {recent.map((tour) => (
            <Link
              key={tour.slug}
              href={`/tours/${tour.slug}`}
              className="bg-ice group flex w-80 shrink-0 snap-start items-center gap-3.5 rounded-2xl p-3 transition hover:bg-lake/15"
            >
              <span className="relative block h-16 w-20 shrink-0 overflow-hidden rounded-lg">
                <TourCardImage src={getTourCardImage(tour)} alt="" sizes="10rem" />
              </span>
              <span className="min-w-0">
                <span className="line-clamp-2 font-bold leading-snug text-ink">
                  {getTourCardTitle(tour)}
                </span>
                <span className="mt-1 block text-sm text-ink-soft">
                  {formatTourDurationBadge(tour.duration).split(" - ")[0].toLowerCase()}, {tour.pricePerHead}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
