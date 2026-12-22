import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, X } from "lucide-react";
import { GoogleRating } from "@/components/GoogleRating";
import { ItineraryAccordion } from "@/components/ItineraryAccordion";
import { MobileTourBookingBar } from "@/components/MobileTourBookingBar";
import { PlaceImage } from "@/components/PlaceImage";
import { RecordTourVisit } from "@/components/RecordTourVisit";
import { SectionHeading } from "@/components/SectionHeading";
import { TourCard } from "@/components/TourCard";
import { TourCardImage } from "@/components/TourCardImage";
import { TourDetailExtras } from "@/components/TourDetailExtras";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { TourJsonLd } from "@/components/TourJsonLd";
import { getTourPhotos, getTourStops, tidy } from "@/lib/destinations";
import { getTourCardImage, getTourCardTitle } from "@/lib/tour-card-images";
import { getTourBySlug, tours } from "@/lib/tours";
import { getTourDifficulty, parseDays } from "@/lib/tour-meta";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return tours.map((tour) => ({ slug: tour.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const tour = getTourBySlug(slug);

  if (!tour) {
    return {};
  }

  const path = `/tours/${slug}`;
  const name = getTourCardTitle(tour);
  const days = parseDays(tour.duration);
  const title = `${name}: ${days} Day Tour`;
  const description = `${days} day tour: ${name}, from ${tour.pricePerHead} per person. See the day by day plan, what is included and pickup points.`;
  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: `${title} | Travel With Moiz`,
      description,
      url: path,
      type: "website",
      images: [
        {
          url: encodeURI(getTourCardImage(tour)),
          alt: name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Travel With Moiz`,
      description,
      images: [encodeURI(getTourCardImage(tour))],
    },
  };
}

export default async function TourDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const tour = getTourBySlug(slug);

  if (!tour) {
    notFound();
  }

  const days = parseDays(tour.duration);
  const nights = tour.duration.match(/(\d+)\s*Night/i)?.[1];
  const length = nights ? `${days} days, ${nights} ${nights === "1" ? "night" : "nights"}` : `${days} days`;
  const photos = getTourPhotos(slug);
  const stops = getTourStops(tour);
  const relatedTours = tours
    .filter(
      (candidate) => candidate.slug !== tour.slug && getTourStops(candidate).some((region) => stops.includes(region)),
    )
    .slice(0, 3);

  const prices = [
    { tier: "Standard", person: tour.pricePerHead, couple: tour.couplePrice },
    ...(tour.deluxePricePerHead && tour.deluxeCouplePrice
      ? [{ tier: "Deluxe", person: tour.deluxePricePerHead, couple: tour.deluxeCouplePrice }]
      : []),
  ];
  const facts = [
    { label: "Length", value: length },
    { label: "Difficulty", value: getTourDifficulty(tour) },
    { label: "Route", value: tidy(tour.location) },
  ];
  const includes = [
    { title: "Included", items: tour.included, Icon: Check, tone: "text-lake-deep" },
    { title: "Not included", items: tour.excluded, Icon: X, tone: "text-signal" },
  ];

  return (
    <article>
      <TourJsonLd tour={tour} slug={slug} />
      <RecordTourVisit slug={slug} />
      <MobileTourBookingBar message={tour.whatsappMessage} price={tour.pricePerHead} />

      <div className="px-4 pt-24 sm:pt-28">
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Breadcrumb" className="-ml-2 flex items-center text-base font-semibold text-ink-soft">
            <Link href="/" className="inline-flex min-h-11 items-center px-2 transition-colors hover:text-signal">
              Home
            </Link>
            <span aria-hidden>/</span>
            <Link href="/tours" className="inline-flex min-h-11 items-center px-2 transition-colors hover:text-signal">
              Tours
            </Link>
          </nav>
          <h1 className="display mt-3 max-w-5xl text-[2.75rem] sm:text-[3.5rem] lg:text-[3.5rem]">
            {getTourCardTitle(tour)}
            <span className="mt-3 block text-2xl tracking-tight text-signal sm:mt-4 sm:text-3xl">{length}</span>
          </h1>
        </div>
      </div>

      <div className="px-4 pb-14 pt-8 sm:pb-16 sm:pt-10">
        <div className="mx-auto grid max-w-7xl gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_23.5rem] xl:gap-x-16">
          {photos.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-start-1">
              {photos.map((photo, index) => (
                <div
                  key={photo.src}
                  className={`relative overflow-hidden rounded-2xl bg-ice ${
                    index === 0
                      ? "col-span-2 aspect-[4/3] sm:aspect-[16/10]"
                      : photos.length === 2
                        ? "col-span-2 aspect-[2/1]"
                        : "aspect-[3/2]"
                  }`}
                >
                  <PlaceImage
                    src={photo.src}
                    alt={photo.alt}
                    priority={index === 0}
                    sizes={index === 0 ? "(min-width: 1024px) 52rem, 100vw" : "(min-width: 1024px) 26rem, 50vw"}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-ice sm:aspect-[16/10] lg:col-start-1">
              <TourCardImage src={getTourCardImage(tour)} alt="" sizes="(min-width: 1024px) 52rem, 100vw" priority />
            </div>
          )}

          <aside aria-label="Prices" className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="rounded-2xl border border-line bg-white p-6 shadow-lift lg:sticky lg:top-24 lg:p-7">
              <p className="text-ink-soft">
                <span className="display block text-[2.5rem] text-ink">{tour.pricePerHead}</span>
                <span className="mt-1.5 block">per person, standard sharing</span>
              </p>
              <table className="mt-6 w-full text-left">
                <thead className="text-sm text-ink-soft">
                  <tr>
                    <th scope="col" className="pb-2 font-semibold">
                      Package
                    </th>
                    <th scope="col" className="pb-2 text-right font-semibold">
                      Per person
                    </th>
                    <th scope="col" className="pb-2 text-right font-semibold">
                      Couple
                    </th>
                  </tr>
                </thead>
                <tbody className="font-bold tabular-nums">
                  {prices.map((price) => (
                    <tr key={price.tier} className="border-t border-line">
                      <th scope="row" className="py-3 font-semibold">
                        {price.tier}
                      </th>
                      <td className="whitespace-nowrap py-3 text-right">{price.person}</td>
                      <td className="whitespace-nowrap py-3 text-right">{price.couple}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t border-line pt-5">
                <h2 className="font-bold">Departure</h2>
                <p className="mt-1 leading-relaxed text-ink-soft">{tidy(tour.departureInfo)}</p>
              </div>
              <WhatsAppButton
                message={tour.whatsappMessage}
                className="mt-6 min-h-14 w-full bg-signal text-lg hover:bg-signal-deep"
              >
                Book this tour
              </WhatsAppButton>
              <GoogleRating className="mt-3 w-full justify-center text-[0.95rem]" />
            </div>
          </aside>

          <div className="space-y-16 pt-2 sm:space-y-20 sm:pt-6 lg:col-start-1">
            <section>
              <p className="max-w-3xl text-xl font-medium leading-relaxed sm:text-2xl sm:leading-relaxed">
                {tidy(tour.summary)}
              </p>
              <dl className="mt-8 grid gap-x-8 gap-y-5 border-y border-line py-6 sm:grid-cols-[auto_auto_1fr] sm:gap-x-12">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt className="text-ink-soft">{fact.label}</dt>
                    <dd className="mt-0.5 text-lg font-bold">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section>
              <h2 className="display text-[2.5rem] sm:text-5xl">Day by day</h2>
              <div className="mt-9">
                <ItineraryAccordion tour={tour} />
              </div>
            </section>

            <section>
              <h2 className="display text-3xl sm:text-[2.5rem]">Places on this route</h2>
              <ul className="mt-6 columns-2 gap-x-5 leading-snug text-ink-soft sm:gap-x-8 sm:text-lg">
                {tour.attractions.map((attraction) => (
                  <li key={attraction} className="break-inside-avoid border-b border-line py-2.5">
                    {tidy(attraction)}
                  </li>
                ))}
              </ul>
            </section>

            <div className="grid gap-12 sm:grid-cols-2 sm:gap-8">
              {includes.map(({ title, items, Icon, tone }) => (
                <section key={title}>
                  <h2 className="display text-3xl sm:text-[2.5rem]">{title}</h2>
                  <ul className="mt-6 space-y-3.5 text-lg leading-snug text-ink-soft">
                    {items.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${tone}`} strokeWidth={3} aria-hidden />
                        {tidy(item)}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            <TourDetailExtras tour={tour} />
          </div>
        </div>
      </div>

      {relatedTours.length > 0 && (
        <section className="bg-ice px-4 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl">
            <SectionHeading title="Similar tours" />
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedTours.map((relatedTour) => (
                <TourCard key={relatedTour.slug} tour={relatedTour} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
