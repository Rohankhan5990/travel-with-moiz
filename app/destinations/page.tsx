import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { PlaceImage } from "@/components/PlaceImage";
import { SectionHeading } from "@/components/SectionHeading";
import { ClosingCta } from "@/components/home/ClosingCta";
import { destinations, getDestinationTours } from "@/lib/destinations";
import { formatRs, getTourBasePrice } from "@/lib/tour-meta";

export const metadata: Metadata = {
  title: "Northern Pakistan Destinations",
  description:
    "Hunza, Skardu, Kashmir, Fairy Meadows, Naran, Swat and Kumrat: what to see in each valley and which of our tours go there.",
  alternates: { canonical: "/destinations" },
  openGraph: {
    title: "Northern Pakistan Destinations | Travel With Moiz",
    description: "What to see in each valley, and which of our tours go there.",
    url: "/destinations",
    images: ["/images/og.jpg"],
  },
};

/** 4 + 2, then three across, then two halves. */
function tileClass(index: number) {
  if (index === 0) return "sm:col-span-2 sm:h-[30rem] lg:col-span-4";
  if (index === 1) return "lg:col-span-2 lg:h-[30rem]";
  return index < 5 ? "sm:h-[26rem] lg:col-span-2" : "sm:h-[26rem] lg:col-span-3";
}

export default function DestinationsPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Destinations", path: "/destinations" }]} />
      <section className="px-4 pb-14 pt-26 sm:pb-16 sm:pt-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            as="h1"
            title="Seven valleys in northern Pakistan"
            text="Choose a region to see its highlights, photos and every tour that goes there."
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-6">
            {destinations.map((destination, index) => {
              const tours = getDestinationTours(destination);
              const from = Math.min(...tours.map((tour) => getTourBasePrice(tour) ?? Infinity));
              return (
                <Link
                  key={destination.slug}
                  href={`/destinations/${destination.slug}`}
                  className={`group relative block h-[22rem] overflow-hidden rounded-2xl bg-ice ${tileClass(index)}`}
                >
                  <PlaceImage
                    src={destination.image}
                    alt={destination.imageAlt}
                    priority={index < 2}
                    sizes={`(min-width: 1024px) ${index === 0 ? 66 : index < 5 ? 33 : 50}vw, (min-width: 640px) 50vw, 100vw`}
                    className={`transition-transform duration-700 group-hover:scale-[1.03] ${destination.imageClass ?? ""}`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-deep/90 via-ink-deep/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white sm:p-7">
                    <div>
                      <h2 className={`display ${index === 0 ? "text-5xl lg:text-7xl" : "text-4xl lg:text-5xl"}`}>
                        {destination.name}
                      </h2>
                      <p className="mt-3 text-lg font-medium leading-snug">{destination.tagline}</p>
                      <p className="mt-1 text-white/85">
                        {tours.length} {tours.length === 1 ? "tour" : "tours"} from {formatRs(from)}
                      </p>
                    </div>
                    <span
                      data-tap
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-colors group-hover:bg-signal group-hover:text-white"
                    >
                      <ArrowRight className="h-5 w-5" aria-hidden />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <ClosingCta />
    </>
  );
}
