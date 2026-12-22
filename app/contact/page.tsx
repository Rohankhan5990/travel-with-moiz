import type { Metadata } from "next";
import { AtSign, Check, MapPin, Phone } from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { google } from "@/lib/google";
import { brand } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Travel With Moiz on WhatsApp, phone, or Instagram to book Pakistan tours to Hunza, Skardu, and Kashmir.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact Travel With Moiz",
    description: "WhatsApp, phone or Instagram. Book Hunza, Skardu, and Kashmir tours.",
    url: "/contact",
    images: ["/images/og.jpg"],
  },
};

const helpful = [
  "Your dates, or the month you have in mind",
  "How many people are coming",
  "The city you will leave from",
  "The place or tour you like",
];

export default function ContactPage() {
  const rows = [
    { label: "Phone", value: brand.phoneDisplay, href: brand.phoneHref, Icon: Phone },
    { label: "Instagram", value: `@${brand.instagram}`, href: brand.instagramUrl, Icon: AtSign },
    { label: "Office", value: "Chauburji, Islamia Park, Lahore", href: google.profileUrl, Icon: MapPin },
  ];

  return (
    <section className="px-4 pb-14 pt-26 sm:pb-16 sm:pt-28">
      <div className="mx-auto max-w-7xl">
        <div className="grid items-end gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div>
            <SectionHeading
              as="h1"
              title="Contact us to plan your tour"
              text="Ask about group dates, couple prices, family plans, hotels, departure cities or a custom route."
            />
            <ul className="mt-10 border-t border-line">
              {rows.map(({ label, value, href, Icon }) => (
                <li key={label} className="border-b border-line">
                  <a
                    href={href}
                    {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                    className="flex items-center gap-4 py-5 transition-colors hover:text-signal"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ice">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-ink-soft">{label}</span>
                      <span className="block text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">
                        {value}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-ink p-7 text-white sm:p-10">
            <h2 className="display text-[2.5rem] sm:text-5xl">Start on WhatsApp</h2>
            <p className="mt-5 text-lg text-white/85">These four things help us suggest the right tour.</p>
            <ul className="mt-5 space-y-3 text-lg font-semibold">
              {helpful.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-lake" strokeWidth={3} aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
            <WhatsAppButton tone="white" className="mt-8 min-h-14 w-full text-lg">
              Chat on WhatsApp
            </WhatsAppButton>
          </div>
        </div>
        <iframe
          title="Travel With Moiz on Google Maps"
          src="https://maps.google.com/maps?cid=3183057784107736052&output=embed"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="mt-14 h-[24rem] w-full rounded-2xl border border-line bg-ice sm:mt-20 sm:h-[30rem]"
        />
      </div>
    </section>
  );
}
