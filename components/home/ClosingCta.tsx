import { Phone } from "lucide-react";
import { PlaceImage } from "@/components/PlaceImage";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { brand } from "@/lib/whatsapp";

export function ClosingCta() {
  return (
    <section className="px-4 pb-14 sm:pb-16">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl bg-ink px-6 py-12 text-white sm:px-12 sm:py-16">
        <PlaceImage
          src="/images/pakistan-places-images/lake.webp"
          alt=""
          sizes="100vw"
          className="drift object-[50%_60%]"
        />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(7_18_48/0.88),rgb(7_18_48/0.55)_55%,rgb(7_18_48/0.15))]" />
        <div className="relative">
          <h2 className="display max-w-[11ch] text-5xl sm:text-[4rem] lg:text-[4.75rem]">Your seat is one message away</h2>
          <p className="mt-4 max-w-md leading-relaxed text-white/85">
            Tell us your dates and how many are coming. We will reply with seats, prices and the pickup point.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <WhatsAppButton tone="white">Chat on WhatsApp</WhatsAppButton>
            <a href={brand.phoneHref} className="btn text-white shadow-[inset_0_0_0_2px_rgb(255_255_255/0.55)] hover:bg-white hover:text-ink">
              <Phone className="h-5 w-5" aria-hidden />
              {brand.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
