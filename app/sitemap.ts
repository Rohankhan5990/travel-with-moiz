import type { MetadataRoute } from "next";
import { destinations } from "@/lib/destinations";
import { absoluteUrl } from "@/lib/site";
import { getTourCardImage } from "@/lib/tour-card-images";
import { tours } from "@/lib/tours";

export const dynamic = "force-static";

const imageUrl = (path: string) => encodeURI(absoluteUrl(path)).replace(/&/g, "&amp;");

/** No lastModified: a build date on every page would be wrong, and Google then ignores it. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["/", "/tours", "/destinations", "/gallery", "/about", "/contact"].map((path) => ({ url: absoluteUrl(path) })),
    ...destinations.map(({ slug, image }) => ({
      url: absoluteUrl(`/destinations/${slug}`),
      images: [imageUrl(image)],
    })),
    ...tours.map((tour) => ({ url: absoluteUrl(`/tours/${tour.slug}`), images: [imageUrl(getTourCardImage(tour))] })),
  ];
}
