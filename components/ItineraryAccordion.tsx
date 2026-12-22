import { tidy } from "@/lib/destinations";
import type { Tour } from "@/lib/tour-types";

/** The route as a road: every day is a stop on the red line. */
export function ItineraryAccordion({ tour }: { tour: Tour }) {
  return (
    <ol>
      {tour.itinerary.map((item, index) => {
        const last = index === tour.itinerary.length - 1;
        return (
          <li key={item.day} className={`relative pl-10 sm:pl-14 ${last ? "" : "pb-10"}`}>
            {last ? null : (
              <span
                aria-hidden
                className="absolute bottom-0 left-[0.6875rem] top-3 w-[3px] bg-signal sm:left-[0.9375rem]"
              />
            )}
            <span
              aria-hidden
              className="absolute left-0 top-0.5 h-[1.625rem] w-[1.625rem] rounded-full border-[7px] border-signal bg-white sm:left-1"
            />
            <p className="font-bold text-signal">{tidy(item.day)}</p>
            <h3 className="mt-1 text-xl font-extrabold leading-snug tracking-tight sm:text-2xl">{tidy(item.title)}</h3>
            <p className="mt-2 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-ink-soft">
              {tidy(item.details)}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
