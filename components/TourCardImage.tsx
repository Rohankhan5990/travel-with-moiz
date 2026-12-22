import { PlaceImage } from "@/components/PlaceImage";

export const CARD_IMAGE_SIZES = "(min-width: 1024px) 25rem, (min-width: 640px) 45vw, 90vw";

/** Fills its (relative, overflow-hidden) parent with the tour's card photo. */
export function TourCardImage({
  src,
  alt,
  priority = false,
  sizes = CARD_IMAGE_SIZES,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <PlaceImage
      src={src}
      alt={alt}
      sizes={sizes}
      priority={priority}
      className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
    />
  );
}
