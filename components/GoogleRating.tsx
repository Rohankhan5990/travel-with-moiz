import { Star } from "lucide-react";
import { google } from "@/lib/google";
import { cn } from "@/lib/utils";

export function GoogleRating({ className }: { className?: string }) {
  return (
    <a
      href={google.profileUrl}
      target="_blank"
      rel="noreferrer"
      className={cn("inline-flex min-h-11 items-center gap-2.5 font-semibold text-ink", className)}
    >
      <span className="flex gap-0.5" aria-hidden>
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className="h-4 w-4 fill-[#f5a400] text-[#f5a400]" />
        ))}
      </span>
      <span className="link">
        {google.rating} on Google, {google.reviewCount} reviews
      </span>
    </a>
  );
}
