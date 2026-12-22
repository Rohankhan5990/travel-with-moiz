"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { TourCard } from "@/components/TourCard";
import { SectionHeading } from "@/components/SectionHeading";
import type { Tour } from "@/lib/tour-types";

const arrowClass = "btn btn-outline h-12 w-12 p-0 disabled:pointer-events-none disabled:opacity-30";

/** Snap rail that lines up with the page grid on the left and runs off the right edge. */
export function PackagesCarousel({ tours, title, text }: { tours: Tour[]; title: string; text?: string }) {
  const railRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft < 8,
      end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8,
    });
  }, []);

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    el.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [measure]);

  const step = (direction: 1 | -1) => {
    const el = railRef.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * (card.offsetWidth + 20), behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-6">
        <SectionHeading title={title} text={text} />
        <div className="hidden shrink-0 gap-2.5 sm:flex">
          <button type="button" aria-label="Previous tours" disabled={edges.start} onClick={() => step(-1)} className={arrowClass}>
            <ArrowLeft className="h-5 w-5" aria-hidden />
          </button>
          <button type="button" aria-label="Next tours" disabled={edges.end} onClick={() => step(1)} className={arrowClass}>
            <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>
      <ul
        ref={railRef}
        className="no-scrollbar mx-[calc(50%-50vw)] mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-8 pt-1 [--rail:max(1rem,calc(50vw-40rem))] sm:mt-8"
        style={{ paddingInline: "var(--rail)", scrollPaddingInline: "var(--rail)" }}
      >
        {tours.map((tour) => (
          <li key={tour.slug} className="flex w-[82vw] max-w-[23rem] shrink-0 snap-start sm:w-[19.25rem] sm:max-w-none">
            <TourCard tour={tour} />
          </li>
        ))}
      </ul>
    </div>
  );
}
