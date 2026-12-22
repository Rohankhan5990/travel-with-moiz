"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { whatsappIcon } from "@/components/WhatsAppButton";
import { brand } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

/**
 * True while a floating button would sit on top of a heading or something people tap, so it can
 * step aside. Large photo tiles are ignored: they stay easy to hit around the button.
 */
export function useStepAside<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [aside, setAside] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    let timer = 0;
    const check = () => {
      timer = 0;
      const own = ref.current?.getBoundingClientRect();
      if (!own) return;
      const gap = 6;
      setAside(
        [
          ...document.querySelectorAll(
            "main a, main button, main input, main summary, main h1, main h2, [data-tap], footer a",
          ),
        ].some((element) => {
          const box = element.getBoundingClientRect();
          return (
            box.height > 0 &&
            box.height < 140 &&
            box.left < own.right + gap &&
            box.right > own.left - gap &&
            box.top < own.bottom + gap &&
            box.bottom > own.top - gap
          );
        }),
      );
    };
    const queue = () => {
      timer ||= window.setTimeout(check, 60);
    };
    // Layout can also move without a scroll, for example when filters or drawers open.
    const observer = new ResizeObserver(queue);
    observer.observe(document.body);
    const afterTap = () => window.setTimeout(queue, 400);
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    document.addEventListener("click", afterTap);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      document.removeEventListener("click", afterTap);
    };
  }, [pathname]);

  return { ref, aside };
}

export const asideClass = "invisible opacity-0";

export function FloatingWhatsApp() {
  const pathname = usePathname();
  const { ref, aside } = useStepAside<HTMLAnchorElement>();

  // Tour pages have their own booking button in view.
  if (pathname.startsWith("/tours/")) return null;

  return (
    <a
      ref={ref}
      href={brand.whatsapp}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Travel With Moiz on WhatsApp"
      className={cn(
        "fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-ink shadow-lift transition-[opacity,visibility,background-color] duration-200 hover:bg-[#1b3273] sm:bottom-5 sm:right-5 sm:h-14 sm:w-14",
        aside && asideClass,
      )}
    >
      <Image src={whatsappIcon} alt="" width={28} height={28} className="h-6 w-6 sm:h-7 sm:w-7" />
    </a>
  );
}
