import Image from "next/image";
import Link from "next/link";
import { GoogleRating } from "@/components/GoogleRating";
import { destinations } from "@/lib/destinations";
import { brand } from "@/lib/whatsapp";

const pages = [
  ["All tours", "/tours"],
  ["Destinations", "/destinations"],
  ["Gallery", "/gallery"],
  ["Reviews", "/#client-reviews"],
  ["About", "/about"],
  ["Contact", "/contact"],
] as const;

const linkClass = "inline-flex min-h-11 w-fit items-center text-ink-soft transition-colors hover:text-signal";

export function Footer() {
  return (
    <footer className="border-t border-line bg-ice px-4 pb-28 pt-16 sm:pt-20 text-ink sm:pb-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <Image src={brand.logoUiSrc} alt="Travel With Moiz logo" width={88} height={88} className="h-22 w-22 rounded-full" />
            <p className="mt-5 max-w-xs leading-relaxed text-ink-soft">
              Group, family and custom tours to Hunza, Skardu, Kashmir and northern Pakistan.
            </p>
            <GoogleRating className="mt-3" />
          </div>
          <nav aria-label="Footer pages">
            <h2 className="text-lg font-extrabold tracking-tight">Explore</h2>
            <div className="mt-2 grid">
              {pages.map(([label, href]) => (
                <Link key={href} href={href} className={linkClass}>
                  {label}
                </Link>
              ))}
            </div>
          </nav>
          <nav aria-label="Footer destinations">
            <h2 className="text-lg font-extrabold tracking-tight">Destinations</h2>
            <div className="mt-2 grid">
              {destinations.map((destination) => (
                <Link key={destination.slug} href={`/destinations/${destination.slug}`} className={linkClass}>
                  {destination.name} tours
                </Link>
              ))}
            </div>
          </nav>
          <div className="col-span-2 lg:col-span-1">
            <h2 className="text-lg font-extrabold tracking-tight">Contact</h2>
            <div className="mt-2 grid">
              <a href={brand.whatsapp} target="_blank" rel="noreferrer" className={linkClass}>
                WhatsApp
              </a>
              <a href={brand.phoneHref} className={linkClass}>
                {brand.phoneDisplay}
              </a>
              <a href={brand.instagramUrl} target="_blank" rel="noreferrer" className={linkClass}>
                @{brand.instagram}
              </a>
              <p className="mt-1.5 text-ink-soft">Tours leave from Lahore and Islamabad</p>
            </div>
          </div>
        </div>
        <p className="mt-14 border-t border-line pt-6 text-sm text-ink-soft">
          © {new Date().getFullYear()} Travel With Moiz
        </p>
      </div>
    </footer>
  );
}
