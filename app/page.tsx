import type { Metadata } from "next";
import { ClientReviewsSection } from "@/components/ClientReviewsSection";
import { FAQ } from "@/components/FAQ";
import { HomepageJsonLd } from "@/components/HomepageJsonLd";
import { PackagesCarousel } from "@/components/PackagesCarousel";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import { SectionHeading } from "@/components/SectionHeading";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { BookingSteps } from "@/components/home/BookingSteps";
import { ClimbProfile } from "@/components/home/ClimbProfile";
import { ClosingCta } from "@/components/home/ClosingCta";
import { DeosaiMoment } from "@/components/home/DeosaiMoment";
import { DestinationPanels } from "@/components/home/DestinationPanels";
import { IncludedSection } from "@/components/home/IncludedSection";
import { JourneyHero } from "@/components/home/JourneyHero";
import { PhotoWall } from "@/components/home/PhotoWall";
import { PlaceMarquee } from "@/components/home/PlaceMarquee";
import { TripPlanner } from "@/components/home/TripPlanner";
import { destinations, getDestinationTours } from "@/lib/destinations";
import { featuredTours } from "@/lib/tours";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** These four open the rail; the rest keep their usual order. */
const lead = [
  "hunza-naltar-china-border-5-days-besham",
  "fairy-meadows-5-days",
  "skardu-manthoka-deosai-basho-6-days",
  "kashmir-neelum-sharda-arang-kel-3-days",
];
const railTours = [
  ...lead.flatMap((slug) => featuredTours.filter((tour) => tour.slug === slug)),
  ...featuredTours.filter((tour) => !lead.includes(tour.slug)),
];

export default function Home() {
  return (
    <>
      <HomepageJsonLd />
      <JourneyHero />
      <PlaceMarquee places={destinations} />
      <RecentlyViewed />
      <DestinationPanels
        panels={destinations.map((destination) => ({
          slug: destination.slug,
          name: destination.name,
          tagline: destination.tagline,
          image: destination.image,
          imageAlt: destination.imageAlt,
          count: getDestinationTours(destination).length,
        }))}
      />

      <section className="overflow-hidden px-4 pb-4 sm:pb-6">
        <div className="mx-auto max-w-7xl">
          <PackagesCarousel
            tours={railTours}
            title="Tours and prices"
            text="Two days in Shogran to eight across Hunza, Skardu and Deosai."
          />
        </div>
      </section>

      <DeosaiMoment />
      <IncludedSection />
      <ClimbProfile />
      <TripPlanner />
      <BookingSteps />
      <ClientReviewsSection />
      <PhotoWall />

      <section className="px-4 py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1.5fr]">
          <SectionHeading title="Before you book" text="Not covered here? Ask us directly.">
            <WhatsAppButton className="mt-7">Ask on WhatsApp</WhatsAppButton>
          </SectionHeading>
          <FAQ />
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
