"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { PlaceImage } from "@/components/PlaceImage";
import { galleryRows } from "@/lib/destinations";

const photos = galleryRows.flat();
const controlClass =
  "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-ink transition-colors hover:bg-lake focus-visible:outline-white!";

export function DestinationGallery() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const step = useCallback(
    (direction: 1 | -1) =>
      setOpenIndex((current) => (current === null ? null : (current + direction + photos.length) % photos.length)),
    [],
  );
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = openIndex !== null;

  // The native dialog traps focus, closes on Escape and returns focus to the photo.
  useEffect(() => {
    if (!isOpen) return;
    dialogRef.current?.showModal();
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, step]);

  const active = isOpen ? photos[openIndex] : null;

  return (
    <>
      <div className="space-y-3 sm:space-y-4">
        {galleryRows.map((row, rowIndex) => (
          <div key={row[0].src} className="flex flex-wrap gap-3 sm:flex-nowrap sm:gap-4">
            {row.map((photo, index) => {
              const ratio = photo.width / photo.height;
              const fullOnPhone = rowIndex === 0 || (row.length === 3 && index === 0);
              return (
                <button
                  key={photo.src}
                  type="button"
                  onClick={() => setOpenIndex(photos.indexOf(photo))}
                  aria-label={`Open photo: ${photo.title}`}
                  className={`group relative min-w-0 overflow-hidden rounded-xl bg-ice text-left sm:basis-0 sm:rounded-2xl ${
                    fullOnPhone ? "basis-full" : "basis-0"
                  }`}
                  style={{ flexGrow: ratio, aspectRatio: ratio }}
                >
                  <PlaceImage
                    src={photo.src}
                    alt={photo.alt}
                    priority={rowIndex === 0}
                    sizes={`(min-width: 640px) ${row.length === 3 ? 34 : 50}vw, ${fullOnPhone ? 100 : 55}vw`}
                    className="transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-deep/80 to-transparent px-3 pb-2.5 pt-10 text-sm font-bold leading-tight text-white sm:px-5 sm:pb-4 sm:text-lg">
                    {photo.title}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {active ? (
        <dialog
          ref={dialogRef}
          aria-label={`Photo: ${active.title}`}
          onClose={() => setOpenIndex(null)}
          className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-ink-deep text-white open:flex open:flex-col"
        >
          <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6">
            <p aria-live="polite" className="text-lg font-extrabold leading-tight sm:text-2xl">
              {active.title}
              <span className="ml-3 whitespace-nowrap text-base font-medium text-white/75">
                {openIndex! + 1} of {photos.length}
              </span>
            </p>
            <button
              type="button"
              aria-label="Close photo"
              onClick={() => dialogRef.current?.close()}
              className={controlClass}
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <div
            className="flex min-h-0 flex-1 items-center justify-center px-4 sm:px-6"
            onClick={(event) => event.target === event.currentTarget && dialogRef.current?.close()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={active.src}
              src={encodeURI(active.src)}
              alt={active.alt}
              width={active.width}
              height={active.height}
              className="max-h-full w-auto max-w-full rounded-2xl object-contain"
            />
          </div>
          <div className="flex justify-center gap-3 py-4 sm:py-5">
            <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className={controlClass}>
              <ChevronLeft className="h-6 w-6" aria-hidden />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => step(1)} className={controlClass}>
              <ChevronRight className="h-6 w-6" aria-hidden />
            </button>
          </div>
        </dialog>
      ) : null}
    </>
  );
}
