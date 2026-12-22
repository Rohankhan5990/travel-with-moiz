import { BedDouble, Bus, Compass, Fuel, Utensils } from "lucide-react";
import { PlaceImage } from "@/components/PlaceImage";

/** Only what all 11 packages list as included (lib/package-tours.ts). */
const included = [
  { icon: Bus, name: "Transport", text: "Coaster or Grand Cabin from your pickup city and back." },
  { icon: BedDouble, name: "Your stay", text: "Hotels on most routes, tents or huts where there are none." },
  { icon: Utensils, name: "Breakfast and dinner", text: "Every package lists its number of meals." },
  { icon: Compass, name: "Tour guide", text: "One of our team travels with the group." },
  { icon: Fuel, name: "Fuel and tolls", text: "Already in the price you see." },
];

export function IncludedSection() {
  return (
    <section aria-labelledby="included-title" className="px-4 py-14 sm:py-16">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative min-h-[16rem] overflow-hidden rounded-2xl bg-ice lg:min-h-[30rem]">
          <PlaceImage
            src="/images/pakistan-places-images/kashmir-valley1.webp"
            alt="A saddled horse grazing above a snowy valley in Kashmir"
            sizes="(min-width: 1024px) 50rem, 100vw"
            className="drift object-[12%_50%]"
          />
        </div>
        <div className="flex flex-col justify-center">
          <h2 id="included-title" className="display text-[2.75rem] text-ink sm:text-5xl lg:text-[3.5rem]">
            One price, the whole road
          </h2>
          <ul className="mt-6 divide-y divide-line border-y border-line sm:mt-7">
            {included.map(({ icon: Icon, name, text }) => (
              <li key={name} className="group flex items-center gap-4 py-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ice text-signal transition-colors duration-300 group-hover:bg-signal group-hover:text-white">
                  <Icon className="h-5.5 w-5.5" strokeWidth={1.75} aria-hidden />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold tracking-tight text-ink">{name}</h3>
                  <p className="mt-0.5 text-ink-soft">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-ink-soft">Jeeps, entry tickets, boating, tea and cold drinks are paid on the way.</p>
        </div>
      </div>
    </section>
  );
}
