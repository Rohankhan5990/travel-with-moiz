import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PlaceImage } from "@/components/PlaceImage";
import { cn } from "@/lib/utils";

const photo = (name: string) => `/images/pakistan-places-images/${name}.webp`;

/** Three columns that travel at different speeds while the section scrolls past. */
const columns = [
  {
    move: "wall-slow",
    tiles: [
      { name: "Mahodand", href: "/destinations/swat", src: photo("swat-mahodand"), alt: "Painted boats on Mahodand Lake", shape: "aspect-square" },
      { name: "Kumrat", href: "/destinations/kumrat", src: photo("kumrat-valley"), alt: "The river through Kumrat's pine forest", shape: "aspect-[3/2]" },
    ],
  },
  {
    move: "wall-fast",
    tiles: [
      { name: "Neelum", href: "/destinations/kashmir", src: photo("Neelum_Valley,_Azad_Jammu_&_Kashmir,_Pakistan"), alt: "Pine slopes above the river in Neelum Valley", shape: "aspect-[3/2]" },
      { name: "Nanga Parbat", href: "/destinations/fairy-meadows", src: photo("Fairy-Meadows-trek"), alt: "Nanga Parbat above the forest at Fairy Meadows", shape: "aspect-square" },
    ],
  },
  {
    move: "wall-slow",
    tiles: [
      { name: "Shangrila", href: "/destinations/skardu", src: photo("1280px-Shangrila_resort_skardu"), alt: "Shangrila's red roofs reflected in its lake", shape: "aspect-square" },
      { name: "Khunjerab", href: "/destinations/hunza", src: photo("Khunjerab-Pass-featured_image.jpg"), alt: "The road up to the gate at Khunjerab Pass", shape: "aspect-[3/2]" },
    ],
  },
];

export function PhotoWall() {
  return (
    <section aria-labelledby="wall-title" className="overflow-hidden bg-ice px-4 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <h2 id="wall-title" className="display text-[2.75rem] text-ink sm:text-[3.5rem] lg:text-[4rem]">
            Get off the bus here
          </h2>
          <Link href="/gallery" className="btn btn-outline">
            Open the gallery
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-5 lg:grid-cols-3">
          {columns.map((column, i) => (
            <div key={i} className={cn("flex flex-col gap-3 sm:gap-5", column.move, i === 2 && "max-lg:col-span-2 max-lg:grid max-lg:grid-cols-2")}>
              {column.tiles.map((tile) => (
                <Link
                  key={tile.name}
                  href={tile.href}
                  className={cn("group relative block overflow-hidden rounded-2xl bg-line", tile.shape, i === 2 && "max-lg:aspect-square")}
                >
                  <PlaceImage
                    src={tile.src}
                    alt={tile.alt}
                    sizes="(min-width: 1024px) 40rem, 70vw"
                    className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink-deep/80 to-transparent" />
                  <span className="absolute inset-x-4 bottom-3 flex items-end justify-between text-white sm:inset-x-6 sm:bottom-5">
                    <span className="display text-2xl sm:text-[2.75rem]">{tile.name}</span>
                    <ArrowRight className="mb-1 h-6 w-6 transition-transform duration-300 group-hover:translate-x-1 max-sm:hidden" aria-hidden />
                  </span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
