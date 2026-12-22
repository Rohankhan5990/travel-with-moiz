import type { Metadata } from "next";
import { Suspense } from "react";
import { SectionHeading } from "@/components/SectionHeading";
import { ClosingCta } from "@/components/home/ClosingCta";
import { CARD_IMAGE_SIZES } from "@/components/TourCardImage";
import { TourExplorer } from "@/components/tours/TourExplorer";
import { placeSrcSet } from "@/lib/place-image";
import { getTourCardImage } from "@/lib/tour-card-images";
import { tours } from "@/lib/tours";

export const metadata: Metadata = {
  title: "Pakistan Tour Packages",
  description:
    "Compare Pakistan tour packages from Rs. 14,000: Hunza, Skardu, Kashmir, Naran, Swat, Kumrat and Fairy Meadows. Filter by days and budget, book on WhatsApp.",
  alternates: {
    canonical: "/tours",
  },
  openGraph: {
    title: "Pakistan Tour Packages | Travel With Moiz",
    description: "Hunza, Skardu, Kashmir, Naran, Swat, Kumrat and Fairy Meadows, with prices and day-by-day plans.",
    url: "/tours",
    images: ["/images/og.jpg"],
  },
};

function ExplorerSkeleton() {
  return (
    <div aria-hidden>
      <div className="skeleton h-72 rounded-2xl" />
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-[28rem] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export default function ToursPage() {
  const firstPhoto = getTourCardImage(tours[0]);

  return (
    <>
      {/* The tour list renders in the browser, so tell it early which photo comes first. */}
      <link
        rel="preload"
        as="image"
        imageSrcSet={placeSrcSet(firstPhoto)}
        imageSizes={CARD_IMAGE_SIZES}
        fetchPriority="high"
      />
      <section className="bg-gradient-to-b from-ice to-white px-4 pb-14 pt-26 sm:pb-16 sm:pt-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            as="h1"
            title="Pakistan tour packages"
            text={`${tours.length} tours from two to eight days. Filter by region, length and budget, or compare up to three side by side.`}
          />
          <div className="mt-10 sm:mt-8">
            <Suspense fallback={<ExplorerSkeleton />}>
              <TourExplorer />
            </Suspense>
          </div>
        </div>
      </section>
      <ClosingCta />
    </>
  );
}
