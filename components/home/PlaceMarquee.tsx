import { Fragment } from "react";
import { PlaceImage } from "@/components/PlaceImage";
import type { Destination } from "@/lib/destinations";

/** A band of place names that slides sideways as the page scrolls. Decorative: the next section links to every place. */
export function PlaceMarquee({ places }: { places: Destination[] }) {
  const row = [...places, ...places];
  return (
    <div aria-hidden className="overflow-hidden bg-signal py-3.5 text-white sm:py-4">
      <div className="marquee flex w-max items-center gap-6 sm:gap-10">
        {row.map((place, i) => (
          <Fragment key={i}>
            <span className="display whitespace-nowrap text-5xl sm:text-[4rem]">{place.name}</span>
            <span className="relative h-10 w-20 shrink-0 overflow-hidden rounded-full sm:h-14 sm:w-32">
              <PlaceImage src={place.image} alt="" sizes="13rem" className={place.imageClass} />
            </span>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
