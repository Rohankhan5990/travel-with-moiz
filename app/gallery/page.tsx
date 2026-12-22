import type { Metadata } from "next";
import { DestinationGallery } from "@/components/DestinationGallery";
import { ClosingCta } from "@/components/home/ClosingCta";
import { SectionHeading } from "@/components/SectionHeading";

export const metadata: Metadata = {
  title: "Northern Pakistan Photo Gallery",
  description:
    "Explore Travel With Moiz destination gallery for Hunza, Skardu, Kashmir, Deosai, Attabad Lake, and Passu Cones.",
  alternates: {
    canonical: "/gallery",
  },
  openGraph: {
    title: "Destination Gallery | Travel With Moiz",
    description: "Hunza, Skardu, Kashmir, Deosai, Attabad Lake, Passu Cones, and more.",
    url: "/gallery",
    images: ["/images/og.jpg"],
  },
};

export default function GalleryPage() {
  return (
    <>
      <section className="px-4 pb-14 sm:pb-16 pt-26 sm:pt-28">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            as="h1"
            title="Photos from the north"
            text="Hunza, Skardu, Deosai, Kashmir, Swat, Kumrat and Fairy Meadows. Open any photo to see it full screen."
          />
          <div className="mt-12">
            <DestinationGallery />
          </div>
        </div>
      </section>
      <ClosingCta />
    </>
  );
}
