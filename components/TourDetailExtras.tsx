import { Plus } from "lucide-react";
import { tidy } from "@/lib/destinations";
import type { Tour } from "@/lib/tour-types";

/** Practical details, one drawer each. Prices and sign-off lines from the flyer are left out. */
export function TourDetailExtras({ tour }: { tour: Tour }) {
  const sections = [
    { title: "Pickup points", items: tour.pickupPoints },
    { title: "Meals", items: tour.mealInfo },
    { title: "What to bring", items: tour.equipment },
    { title: "Travelling with children", items: tour.childrenPolicy },
    { title: "Seats", items: tour.seatPolicy },
    {
      title: "How to book",
      items: [
        ...(tour.registration ?? []),
        ...(tour.packageDetail ?? []).filter((line) => !/^(standard|deluxe|duration)/i.test(line)),
        ...(tour.bookingContact ? [`Call or WhatsApp ${tour.bookingContact.replace(/^[^\d]*/, "")}`] : []),
      ],
    },
    { title: "Notes", items: tour.notes?.filter((line) => !/thank you|stay blessed|smiles/i.test(line)) },
    { title: "Terms and conditions", items: tour.terms },
  ].filter((section) => section.items && section.items.length > 0);

  if (sections.length === 0) return null;

  return (
    <section>
      <h2 className="display text-3xl sm:text-[2.5rem]">Before you go</h2>
      <div className="mt-6 border-t border-line">
        {sections.map(({ title, items }, index) => (
          <details key={title} open={index === 0} className="group border-b border-line">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-bold transition-colors hover:text-signal sm:text-xl [&::-webkit-details-marker]:hidden">
              {title}
              <Plus className="h-6 w-6 shrink-0 transition-transform duration-300 group-open:rotate-45" aria-hidden />
            </summary>
            <ul className="max-w-2xl list-disc space-y-2 pb-6 pl-5 text-lg leading-relaxed text-ink-soft marker:text-lake-deep">
              {items!.map((item) => (
                <li key={item}>{tidy(item)}</li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
