import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PlaceImage } from "@/components/PlaceImage";

/** One photograph that opens from a frame to the full screen while you scroll. */
export function DeosaiMoment() {
  return (
    <section aria-labelledby="deosai-title" className="moment relative">
      <div className="moment-stage relative h-svh min-h-[34rem] overflow-hidden">
        <div className="moment-photo absolute inset-0 overflow-hidden">
          <PlaceImage
            src="/images/pakistan-places-images/07-Days-Tour--Skardu-Deosai-National-Park-Pakistan-1606385403579.webp"
            alt="Sheep grazing among pink wildflowers beside a blue lake on the Deosai plains"
            sizes="(min-aspect-ratio: 9/4) 100vw, 225vh"
          />
          <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(7_18_48/0.5),rgb(7_18_48/0)_45%,rgb(7_18_48/0.72))]" />
        </div>
        <div className="moment-copy absolute inset-0 px-4 pb-10 pt-28 text-white sm:pb-14 sm:pt-32">
          <div className="mx-auto flex h-full max-w-7xl flex-col justify-between">
            <h2 id="deosai-title" className="display text-[clamp(3.25rem,8.5vw,7.5rem)] leading-[0.82]">
              Deosai at
              <br />
              4,114 metres
            </h2>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <p className="max-w-md text-lg font-medium leading-snug sm:text-xl">
                Wildflowers, brown bears and a blue lake, on one of the highest plains in the world.
              </p>
              <Link href="/tours/skardu-manthoka-deosai-basho-6-days" className="btn btn-white">
                See the 6 day tour <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
