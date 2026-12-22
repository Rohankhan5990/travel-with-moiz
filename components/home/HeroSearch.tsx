"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Compass, Heart, Home, MapPin, Mountain, Search, Users } from "lucide-react";
import { Dropdown, type DropdownOption } from "@/components/Dropdown";
import { PlaceImage } from "@/components/PlaceImage";
import { destinations, getDestinationTours } from "@/lib/destinations";
import { parseDays } from "@/lib/tour-meta";
import { tours } from "@/lib/tours";

const count = (n: number) => `${n} ${n === 1 ? "tour" : "tours"}`;
const between = (min: number, max: number) =>
  count(tours.filter((tour) => parseDays(tour.duration) >= min && parseDays(tour.duration) <= max).length);

function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-ice text-ink [&>svg]:h-5 [&>svg]:w-5">{children}</span>
  );
}

const places: DropdownOption[] = [
  { value: "", label: "Anywhere north", hint: count(tours.length), visual: <Badge><Compass aria-hidden /></Badge> },
  ...destinations.map((place) => ({
    value: place.region,
    label: place.name,
    hint: count(getDestinationTours(place).length),
    visual: (
      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-ice">
        <PlaceImage src={place.image} alt="" sizes="40px" className={place.imageClass} />
      </span>
    ),
  })),
];

/** The numbers are days inside each range; /tours turns them back into its length filter. */
const lengths: DropdownOption[] = [
  { value: "", label: "Any length", hint: "2 to 8 days" },
  { value: "3", label: "2 to 3 days", hint: `Weekend, ${between(2, 3)}` },
  { value: "5", label: "4 to 5 days", hint: between(4, 5) },
  { value: "7", label: "6 days or more", hint: between(6, 99) },
];

const groups: DropdownOption[] = [
  { value: "", label: "Anyone", visual: <Badge><Users aria-hidden /></Badge> },
  { value: "Family", label: "Family", visual: <Badge><Home aria-hidden /></Badge> },
  { value: "Couple", label: "Couple", visual: <Badge><Heart aria-hidden /></Badge> },
  { value: "Group", label: "Group", visual: <Badge><Mountain aria-hidden /></Badge> },
];

/** Quick search on the first screen. The tour list on /tours reads the same query names. */
export function HeroSearch() {
  const router = useRouter();
  const [region, setRegion] = useState("");
  const [days, setDays] = useState("");
  const [group, setGroup] = useState("");

  const search = (event: FormEvent) => {
    event.preventDefault();
    const query = new URLSearchParams({ ...(region && { region }), ...(days && { days }), ...(group && { group }) });
    router.push(`/tours${query.size ? `?${query}` : ""}#explorer`);
  };

  return (
    <form
      onSubmit={search}
      aria-label="Search tours"
      className="grid max-w-4xl grid-cols-[1.15fr_1fr_1fr_auto] items-center gap-1 rounded-2xl bg-white p-2 shadow-[0_24px_60px_-22px_rgb(11_27_69/0.5)]"
    >
      <Dropdown label="Where" icon={<MapPin aria-hidden />} options={places} value={region} onChange={setRegion} columns={2} />
      <Dropdown label="How long" icon={<CalendarDays aria-hidden />} options={lengths} value={days} onChange={setDays} />
      <Dropdown label="Who is coming" icon={<Users aria-hidden />} options={groups} value={group} onChange={setGroup} />
      <button type="submit" className="btn btn-primary ml-1 rounded-xl px-6">
        <Search className="h-4.5 w-4.5" aria-hidden />
        Find tours
      </button>
    </form>
  );
}
