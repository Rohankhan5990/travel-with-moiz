import Link from "next/link";
import { PlaceImage } from "@/components/PlaceImage";
import { WhatsAppButton } from "@/components/WhatsAppButton";

export default function NotFound() {
  return (
    <section className="px-4 pb-16 pt-24 sm:pb-20 sm:pt-28">
      <div className="relative mx-auto flex min-h-[34rem] max-w-7xl overflow-hidden rounded-2xl bg-ink sm:min-h-[min(74vh,42rem)]">
        <PlaceImage
          src="/images/pakistan-places-images/Khunjerab-Pass-featured_image.jpg.webp"
          alt="The empty road leading to the border gate at Khunjerab Pass"
          sizes="(min-width: 1280px) 80rem, 100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-deep/90 via-ink-deep/45 to-ink-deep/10" />
        <div className="relative p-6 pt-10 text-white sm:p-10 lg:p-14">
          <h1 className="display max-w-[11ch] text-5xl sm:text-[3.5rem] lg:text-[4rem]">This road is closed</h1>
          <p className="mt-5 max-w-md text-lg font-medium sm:text-xl">We could not find that page. Try the tours, or ask us on WhatsApp.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/tours" className="btn btn-primary">
              See all tours
            </Link>
            <WhatsAppButton tone="white">Chat on WhatsApp</WhatsAppButton>
          </div>
        </div>
      </div>
    </section>
  );
}
