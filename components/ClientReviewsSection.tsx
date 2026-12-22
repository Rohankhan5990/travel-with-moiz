"use client";

import { reviews } from "@/lib/tours";
import { videoReviewSrc, videoReviews } from "@/lib/video-reviews";
import { Play } from "lucide-react";
import { GoogleRating } from "@/components/GoogleRating";
import { google } from "@/lib/google";
import { cn } from "@/lib/utils";
import { useCallback, useEffect, useRef, useState } from "react";

/** Short names, and a crop that keeps lettering burnt into the footage out of the still frame. */
const stills: Record<string, { title: string; crop: string }> = {
  "kashmir-keran": { title: "Keran, Kashmir", crop: "object-bottom md:object-[50%_61%]" },
  naran: { title: "Naran", crop: "object-[50%_92%] md:object-[50%_65%]" },
  swat: { title: "Swat", crop: "object-[50%_70%] md:object-[50%_40%]" },
};

function ClientReviewVideos() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());

  const setRef = useCallback((id: string, el: HTMLVideoElement | null) => {
    if (el) videoRefs.current.set(id, el);
    else videoRefs.current.delete(id);
  }, []);

  useEffect(() => {
    if (!playingId) return;
    videoRefs.current.forEach((video, key) => {
      if (key !== playingId) video.pause();
    });
  }, [playingId]);

  const handlePlayClick = (id: string) => {
    const v = videoRefs.current.get(id);
    if (v) {
      void v.play();
      setPlayingId(id);
    }
  };

  if (videoReviews.length === 0) return null;

  return (
    <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:px-0">
      {videoReviews.map((review) => {
        const isActive = playingId === review.id;
        const still = stills[review.id];
        const title = still?.title ?? review.title;
        return (
          <li key={review.id} className="group w-[76vw] max-w-sm shrink-0 snap-start md:w-auto md:max-w-none">
            <div className="relative aspect-[4/5] md:aspect-square overflow-hidden rounded-2xl bg-ink">
              <video
                ref={(el) => setRef(review.id, el)}
                className="absolute inset-0 h-full w-full object-contain"
                preload="none"
                playsInline
                controls={isActive}
                onPlay={() => setPlayingId(review.id)}
                onPause={() => setPlayingId((current) => (current === review.id ? null : current))}
                onEnded={() => setPlayingId((current) => (current === review.id ? null : current))}
              >
                <source src={videoReviewSrc(review)} type="video/mp4" />
              </video>
              {/* The still is a small image, so no video downloads until someone presses play. */}
              {isActive ? null : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/images/reviews/${review.id}.webp`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className={cn("absolute inset-0 h-full w-full scale-[1.015] object-cover", still?.crop)}
                />
              )}
              {isActive ? null : (
                <button
                  type="button"
                  aria-label={`Play guest video: ${title}`}
                  onClick={() => handlePlayClick(review.id)}
                  className="absolute inset-0 flex items-end bg-[linear-gradient(to_top,rgb(7_18_48/0.85),transparent_45%)] p-5 text-left text-white"
                >
                  <span className="flex items-center gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-signal transition-transform duration-300 group-hover:scale-105">
                      <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden />
                    </span>
                    <span className="text-xl font-extrabold leading-tight tracking-tight">{title}</span>
                  </span>
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function ClientReviewsSection() {
  return (
    <section id="client-reviews" className="scroll-mt-16 px-4 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="display text-[2.5rem] text-ink sm:text-5xl lg:text-[3.5rem]">What travellers say</h2>
            <GoogleRating className="mt-4 text-lg" />
          </div>
          <a href={google.profileUrl} target="_blank" rel="noreferrer" className="btn btn-outline">
            Read all reviews on Google
          </a>
        </div>
        <div className="mt-10 sm:mt-8">
          <ClientReviewVideos />
        </div>
        <div className="mt-8 grid gap-7 md:grid-cols-3 md:gap-5">
          {reviews.map((review) => (
            <figure key={review.name} className="flex flex-col border-t border-line pt-6 md:pr-8">
              <blockquote className="flex-1 text-lg font-semibold leading-snug tracking-[-0.01em] text-ink">“{review.text}”</blockquote>
              <figcaption className="mt-5 text-ink-soft">
                <span className="font-bold text-ink">{review.name}</span>, {review.location}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
