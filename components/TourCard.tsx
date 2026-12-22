import Link from "next/link";
import { TourCardImage } from "@/components/TourCardImage";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { WishlistButton } from "@/components/WishlistButton";
import type { Tour } from "@/lib/tour-types";
import { getTourCardImage, getTourCardTitle } from "@/lib/tour-card-images";
import { formatTourDurationBadge } from "@/lib/tour-duration";
import { getTourDifficulty } from "@/lib/tour-meta";

export function TourCard({ tour, priority = false }: { tour: Tour; priority?: boolean }) {
  const title = getTourCardTitle(tour);
  const href = `/tours/${tour.slug}`;

  return (
    <article className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl bg-white shadow-[inset_0_0_0_1px_var(--line)] transition-shadow duration-300 hover:shadow-[inset_0_0_0_1px_var(--line),0_24px_48px_-24px_rgb(11_27_69/0.35)]">
      <Link href={href} tabIndex={-1} aria-hidden className="relative block aspect-[3/2] overflow-hidden bg-ice">
        <TourCardImage src={getTourCardImage(tour)} alt="" priority={priority} />
      </Link>
      <WishlistButton slug={tour.slug} className="absolute right-3 top-3" />

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-[0.9375rem] font-semibold text-ink-soft">
          {formatTourDurationBadge(tour.duration).replace(" - ", ", ").toLowerCase()}, {getTourDifficulty(tour).toLowerCase()}
        </p>
        <h3 className="mt-1.5 text-balance text-xl font-extrabold leading-[1.12] tracking-[-0.03em] text-ink">
          <Link href={href} className="transition-colors hover:text-signal">
            {title}
          </Link>
        </h3>
        <p className="mt-2.5 line-clamp-2 text-[0.9375rem] leading-snug text-ink-soft">
          {tour.location.replaceAll(" · ", ", ")}
        </p>

        <div className="mt-auto pt-4">
          <p className="flex items-baseline gap-2 text-ink-soft">
            <span className="text-2xl font-extrabold leading-none tracking-[-0.035em] text-ink">{tour.pricePerHead}</span>
            <span className="text-[0.9375rem]">per person</span>
          </p>
          <p className="mt-2 text-[0.9375rem] text-ink-soft">
            Couple {tour.couplePrice}
            {tour.deluxePricePerHead ? `, deluxe ${tour.deluxePricePerHead}` : null}
          </p>
          <div className="mt-4 flex gap-2.5">
            <Link href={href} aria-label={`View tour: ${title}`} className="btn btn-primary flex-1">
              View tour
            </Link>
            <WhatsAppButton message={tour.whatsappMessage} className="w-12 shrink-0 px-0">
              <span className="sr-only">Book {title} on WhatsApp</span>
            </WhatsAppButton>
          </div>
        </div>
      </div>
    </article>
  );
}
