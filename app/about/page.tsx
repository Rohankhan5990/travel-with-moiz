import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GoogleRating } from "@/components/GoogleRating";
import { PlaceImage } from "@/components/PlaceImage";
import { ClosingCta } from "@/components/home/ClosingCta";
import { SectionHeading } from "@/components/SectionHeading";
import { destinations } from "@/lib/destinations";
import { formatRs, getTourBasePrice, parseDays } from "@/lib/tour-meta";
import { tours } from "@/lib/tours";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Travel With Moiz is a Lahore tour operator running group, family and custom trips to Hunza, Skardu, Kashmir and northern Pakistan.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Travel With Moiz",
    description: "Pakistan travel brand for Hunza, Skardu, Kashmir, family, group, and custom northern Pakistan tours.",
    url: "/about",
    images: ["/images/og.jpg"],
  },
};

const values = [
  {
    title: "Prices up front",
    text: "Every package lists its price per person and per couple, what is included and what is not.",
  },
  {
    title: "Families and groups",
    text: "Join a group departure, or ask for a private trip for your own family or office.",
  },
  { title: "Time for photos", text: "Stops are planned around the lakes, passes and viewpoints people come to see." },
  {
    title: "Booked by message",
    text: "Send your questions on WhatsApp or call us. We reply with dates, seats and the pickup point.",
  },
];

export default function AboutPage() {
  const days = tours.map((tour) => parseDays(tour.duration));
  const cheapest = Math.min(...tours.map((tour) => getTourBasePrice(tour) ?? Infinity));
  const facts = [
    { value: String(tours.length), label: "tours to choose from" },
    { value: String(destinations.length), label: "valleys and regions" },
    { value: `${Math.min(...days)} to ${Math.max(...days)}`, label: "days on the road" },
    { value: formatRs(cheapest), label: "lowest price per person" },
  ];

  return (
    <>
      <section className="px-4 pb-16 pt-28 sm:pb-20 sm:pt-32 lg:pt-36">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <SectionHeading
            as="h1"
            title="We run tours to northern Pakistan"
            text="Travel With Moiz is based in Lahore. We take families, couples, students and groups of friends to the mountains, and you book by talking to us on WhatsApp."
          >
            <GoogleRating className="mt-5" />
          </SectionHeading>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-ice lg:aspect-[1/1.02]">
            <PlaceImage
              src="/images/pakistan-places-images/passu-8.webp"
              alt="A traveller with a red umbrella on the road to the Passu Cones"
              sizes="(min-width: 1024px) 60vw, 100vw"
              priority
              className="object-[30%_50%]"
            />
          </div>
        </div>
        <dl className="mx-auto mt-14 grid max-w-7xl grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-10 sm:mt-20 lg:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-2 text-lg text-ink-soft">{fact.label}</dt>
              <dd className="display whitespace-nowrap text-[2.25rem] sm:text-5xl">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-ice px-4 py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white lg:aspect-[1/1]">
            <PlaceImage
              src="/images/pakistan-places-images/lake.webp"
              alt="A traveller resting on the bank of a mountain lake below snowfields"
              sizes="(min-width: 1024px) 70vw, 100vw"
              className="object-[45%_50%]"
            />
          </div>
          <div>
            <h2 className="display text-[2.5rem] sm:text-5xl lg:text-[3.5rem]">How we plan a trip</h2>
            <dl className="mt-8 border-t border-line">
              {values.map((value) => (
                <div key={value.title} className="border-b border-line py-5">
                  <dt className="text-xl font-extrabold tracking-tight sm:text-2xl">{value.title}</dt>
                  <dd className="mt-1.5 text-lg leading-relaxed text-ink-soft">{value.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="display text-[2.5rem] sm:text-5xl lg:text-[3.5rem]">Where we go</h2>
          <ul className="mt-8 border-t border-line">
            {destinations.map((destination) => (
              <li key={destination.slug} className="border-b border-line">
                <Link
                  href={`/destinations/${destination.slug}`}
                  className="group flex items-center gap-4 py-4 transition-colors hover:text-signal sm:gap-6"
                >
                  <span className="relative block h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-ice sm:h-20 sm:w-32 sm:rounded-2xl">
                    <PlaceImage src={destination.image} alt="" sizes="8rem" />
                  </span>
                  <span className="min-w-0 flex-1 sm:grid sm:grid-cols-2 sm:items-center sm:gap-6">
                    <span className="block text-2xl font-extrabold tracking-tight sm:text-3xl">{destination.name}</span>
                    <span className="mt-0.5 block leading-snug text-ink-soft sm:mt-0 sm:text-lg">
                      {destination.tagline}
                    </span>
                  </span>
                  <ArrowRight className="h-6 w-6 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <ClosingCta />
    </>
  );
}
