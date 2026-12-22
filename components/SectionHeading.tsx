import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  title,
  text,
  className,
  as: Heading = "h2",
  children,
}: {
  title: string;
  text?: string;
  className?: string;
  /** Use "h1" once per page for the page title. */
  as?: "h1" | "h2";
  children?: ReactNode;
}) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <Heading
        className={cn(
          "display text-ink",
          Heading === "h1" ? "text-5xl sm:text-6xl lg:text-7xl" : "text-[2.75rem] sm:text-5xl lg:text-[3.5rem]",
        )}
      >
        {title}
      </Heading>
      {text ? <p className="mt-3 max-w-2xl text-pretty leading-relaxed sm:text-lg text-ink-soft">{text}</p> : null}
      {children}
    </div>
  );
}
