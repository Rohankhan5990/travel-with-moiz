import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BreadcrumbJsonLd } from "@/components/BreadcrumbJsonLd";
import { FAQ } from "@/components/FAQ";
import { PlaceImage } from "@/components/PlaceImage";
import { SectionHeading } from "@/components/SectionHeading";
import { TourCard } from "@/components/TourCard";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { ClosingCta } from "@/components/home/ClosingCta";
import { destinations, getDestinationBySlug, getDestinationTours } from "@/lib/destinations";
import { formatRs, getTourBasePrice, parseDays } from "@/lib/tour-meta";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return destinations.map(({ slug }) => ({ slug }));
}

function getFacts(slug: string) {
  const destination = getDestinationBySlug(slug);
  if (!destination) return null;
  const tours = getDestinationTours(destination);
  const prices = tours.map(getTourBasePrice).filter((price): price is number => price !== null);
  const days = tours.map((tour) => parseDays(tour.duration));
  const shortest = Math.min(...days);
  const longest = Math.max(...days);
  return {
    destination,
    tours,
    from: formatRs(Math.min(...prices)),
    length: shortest === longest ? `${shortest} days` : `${shortest} to ${longest} days`,
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const facts = getFacts(slug);
  if (!facts) return {};
  const { destination, tours, from, length } = facts;
  const description = `${destination.name} tour packages from Lahore and Islamabad, from ${from} per person. ${tours.length} ${tours.length === 1 ? "tour" : "tours"}, ${length}: ${destination.tagline}.`;
  return {
    title: `${destination.name} Tour Packages from ${from}`,
    description,
    alternates: { canonical: `/destinations/${slug}` },
    openGraph: {
      title: `${destination.name} Tour Packages | Travel With Moiz`,
      description,
      url: `/destinations/${slug}`,
      images: [{ url: encodeURI(destination.image), alt: destination.imageAlt }],
    },
  };
}

export default async function DestinationPage({ params }: PageProps) {
  const { slug } = await params;
  const facts = getFacts(slug);
  if (!facts) notFound();
  const { destination, tours, from, length } = facts;
  const { name } = destination;
  const others = destinations.filter((item) => item.slug !== slug);

  const questions = [
    {
      question: `How much does a ${name} tour cost?`,
      answer: `Our ${name} tours start from ${from} per person on standard sharing. Couple and deluxe prices are listed on each tour.`,
    },
    {
      question: `How many days do I need for ${name}?`,
      answer: `Our ${name} packages run for ${length}, including travel from Lahore or Islamabad.`,
    },
    {
      question: `What is included in a ${name} tour?`,
      answer:
        "Transport and hotel stays are part of our packages, along with selected meals. Each tour page has the full included and not included lists.",
    },
  ];

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Destinations", path: "/destinations" },
          { name, path: `/destinations/${slug}` },
        ]}
      />
      <section className="px-4 pt-24 sm:pt-28">
        <div className="relative mx-auto flex min-h-[34rem] max-w-7xl items-end overflow-hidden rounded-2xl bg-ink sm:min-h-[min(76vh,44rem)]">
          <PlaceImage
            src={destination.image}
            alt={destination.imageAlt}
            sizes="(min-width: 1280px) 80rem, 100vw"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-deep/90 via-ink-deep/30 to-transparent" />
          <div className="relative p-6 text-white sm:p-10 lg:p-14">
            <h1 className="display text-5xl sm:text-[3.5rem] lg:text-[4rem]">{name} tour packages</h1>
            <p className="mt-5 text-balance text-lg font-medium sm:text-2xl">
              From {from} per person, {length}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#tours" className="btn btn-primary">
                See {name} tours
              </a>
              <WhatsAppButton
                tone="white"
                message={`Hi Travel With Moiz, I want to visit ${name}. Please share dates and prices.`}
              >
                Ask about {name}
              </WhatsAppButton>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading title={`What to see in ${name}`} />
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">{destination.intro}</p>
          </div>
          <dl className="border-t border-line lg:mt-1">
            {destination.highlights.map((item) => (
              <div key={item.title} className="border-b border-line py-5">
                <dt className="text-2xl font-extrabold tracking-tight text-ink">{item.title}</dt>
                <dd className="mt-1 text-lg text-ink-soft">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
        {destination.photos.length > 0 ? (
          <div
            className={`mx-auto mt-14 grid max-w-7xl gap-4 ${destination.photos.length > 1 ? "sm:grid-cols-2" : ""}`}
          >
            {destination.photos.map((photo) => (
              <div key={photo.src} className="group relative h-72 overflow-hidden rounded-2xl bg-ice sm:h-[26rem]">
                <PlaceImage
                  src={photo.src}
                  alt={photo.alt}
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
            ))}
          </div>
        ) : null}
      </section>

      <section id="tours" className="scroll-mt-20 bg-ice px-4 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <SectionHeading title={`${name} tours and prices`} />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tours.map((tour) => (
              <TourCard key={tour.slug} tour={tour} />
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1.5fr]">
          <SectionHeading title={`${name} trip questions`} />
          <FAQ items={questions} />
        </div>
        <nav aria-label="Other destinations" className="mx-auto mt-20 max-w-7xl sm:mt-28">
          <h2 className="display text-3xl sm:text-[2.5rem]">More valleys</h2>
          <div className="no-scrollbar -mx-4 mt-7 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-0 lg:grid-cols-6">
            {others.map((item) => (
              <Link
                key={item.slug}
                href={`/destinations/${item.slug}`}
                className="group relative block h-60 w-44 shrink-0 snap-start scroll-ml-4 overflow-hidden rounded-2xl bg-ice sm:w-auto"
              >
                <PlaceImage
                  src={item.image}
                  alt=""
                  sizes="20rem"
                  className={`transition-transform duration-700 group-hover:scale-[1.04] ${item.imageClass ?? ""}`}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink-deep/85 to-transparent to-60%" />
                <span className="absolute inset-x-0 bottom-0 p-4 text-xl font-extrabold leading-tight tracking-tight text-white">
                  {item.name}
                </span>
              </Link>
            ))}
          </div>
        </nav>
      </section>
      <ClosingCta />
    </>
  );
}
