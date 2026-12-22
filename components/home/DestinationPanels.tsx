"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PlaceImage } from "@/components/PlaceImage";
import { SectionHeading } from "@/components/SectionHeading";
import { cn } from "@/lib/utils";

type Panel = { slug: string; name: string; tagline: string; image: string; imageAlt: string; count: number };

/** Keeps the subject of each photo in frame when the panel is a narrow column. */
const focus: Record<string, string> = {
  hunza: "object-[38%_50%]",
  skardu: "object-[74%_50%]",
  "fairy-meadows": "object-[34%_50%]",
  naran: "object-[42%_50%]",
  swat: "object-[58%_50%]",
  kumrat: "object-[48%_50%]",
};

export function DestinationPanels({ panels }: { panels: Panel[] }) {
  const [open, setOpen] = useState(0);

  return (
    <section id="destinations" className="scroll-mt-16 overflow-hidden px-4 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <SectionHeading title="Pick your valley" text="Seven regions, each with its own tours, prices and places to stop." />
          <Link href="/destinations" className="btn btn-outline">
            All destinations
          </Link>
        </div>
        <div className="panels no-scrollbar -mx-4 mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 scroll-px-4 sm:mt-8 lg:mx-0 lg:h-[27rem]! lg:gap-2.5! lg:overflow-visible lg:px-0">
          {panels.map((panel, index) => {
            const active = open === index;
            return (
              <Link
                key={panel.slug}
                href={`/destinations/${panel.slug}`}
                data-open={active}
                onMouseEnter={() => setOpen(index)}
                onFocus={() => setOpen(index)}
                className={cn(
                  "panel group relative block h-[21rem] w-[66vw] max-w-sm shrink-0 snap-start overflow-hidden rounded-2xl bg-ice lg:h-full lg:w-auto lg:max-w-none lg:shrink",
                  active && "lg:grow-[3.1]!",
                )}
              >
                <PlaceImage
                  src={panel.image}
                  alt={panel.imageAlt}
                  sizes="(min-width: 1024px) 56rem, 45rem"
                  className={focus[panel.slug]}
                />
                <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink-deep/90 via-ink-deep/45 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-5 text-white lg:px-3 lg:pb-5 xl:px-4">
                  <span
                    className={cn(
                      "display block text-[2.5rem] transition-[font-size,transform] duration-500 ease-out",
                      active ? "lg:translate-x-2 lg:text-[2.75rem]" : "lg:text-[1.125rem] xl:text-[1.375rem] lg:tracking-[-0.03em]",
                    )}
                  >
                    {panel.name}
                  </span>
                  <span
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-500 ease-out lg:translate-x-2",
                      active ? "lg:grid-rows-[1fr] lg:opacity-100" : "lg:grid-rows-[0fr] lg:opacity-0",
                    )}
                  >
                    <span className="overflow-hidden">
                      <span className="block pt-2.5 font-medium leading-snug lg:w-[16.5rem] xl:w-[21rem]">{panel.tagline}</span>
                      <span className="mt-2 flex items-center gap-1.5 pb-1 font-bold">
                        {panel.count} {panel.count === 1 ? "tour" : "tours"}
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                      </span>
                    </span>
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
