"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/traveler-prefs";
import { cn } from "@/lib/utils";

export function WishlistButton({ slug, className }: { slug: string; className?: string }) {
  const { has, toggle } = useWishlist();
  const saved = has(slug);

  return (
    <button
      type="button"
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      aria-pressed={saved}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggle(slug);
      }}
      className={cn(
        "flex h-11 w-11 items-center justify-center rounded-full transition-[background-color,color,transform] duration-200 active:scale-90",
        saved
          ? "bg-signal text-white"
          : "bg-white text-ink hover:text-signal",
        className,
      )}
    >
      <Heart className={cn("h-5 w-5", saved && "fill-current")} strokeWidth={2} />
    </button>
  );
}
