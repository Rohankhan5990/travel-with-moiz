"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { brand } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Tours", href: "/tours" },
  { label: "Destinations", href: "/destinations" },
  { label: "Gallery", href: "/gallery" },
  { label: "Reviews", href: "/#client-reviews" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

function isActive(pathname: string, href: string) {
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300",
        scrolled || open ? "bg-white shadow-[0_1px_0_var(--line)]" : "bg-transparent",
      )}
    >
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 xl:px-0">
        <Link href="/" className="flex items-center gap-3 text-ink" onClick={() => setOpen(false)}>
          <Image
            src={brand.logoUiSrc}
            alt=""
            width={56}
            height={56}
            loading="eager"
            className="h-11 w-11 rounded-full"
          />
          <span className="text-lg font-extrabold tracking-tight">Travel With Moiz</span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn("flex min-h-11 items-center rounded-full px-3.5 font-semibold transition-colors hover:text-signal", active ? "text-signal" : "text-ink")}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <WhatsAppButton className="hidden lg:inline-flex">Chat on WhatsApp</WhatsAppButton>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-ink text-white lg:hidden"
        >
          {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </nav>

      {open ? (
        <div id="mobile-menu" className="h-[calc(100svh-4rem)] overflow-y-auto bg-white px-4 pb-10 pt-2 lg:hidden">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "display block border-b border-line py-4 text-3xl",
                isActive(pathname, item.href) ? "text-signal" : "text-ink",
              )}
            >
              {item.label}
            </Link>
          ))}
          <WhatsAppButton className="mt-8 w-full">Chat on WhatsApp</WhatsAppButton>
        </div>
      ) : null}
    </header>
  );
}
