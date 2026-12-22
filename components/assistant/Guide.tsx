import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import styles from "./guide.module.css";

export type GuideMood = "idle" | "open" | "thinking" | "dragging" | "cheer" | "wave";

/**
 * The assistant's face: an illustrated tour guide in front of the mountains, cap popping out of the
 * circle. Six poses sit side by side in one image, so changing mood never waits for a download.
 * Decorative; the control around it names it.
 */
export function Guide({ size, mood = "idle", flip = false, className }: { size: string; mood?: GuideMood; flip?: boolean; className?: string }) {
  return (
    <span aria-hidden data-mood={mood} className={cn(styles.guide, className)} style={{ fontSize: size } as CSSProperties}>
      <span className={styles.shadow} />
      <span className={styles.body}>
        <span className={styles.sky}>
          <svg viewBox="0 0 100 100" className={styles.peaks}>
            <path d="M0 66 18 40l11 12 17-28 15 24 14-16 25 34v34H0Z" fill="#7d97bd" />
            <path d="m46 24 9 14-6-3-5 6-6-4ZM18 40l6 7-6 1-5 1ZM75 32l8 11-6-2-8 1Z" fill="#fff" />
            <path d="M0 74q26-14 50-4t50-4v34H0Z" fill="#14b4c8" />
          </svg>
        </span>
        <span className={styles.frame}>
          <span className={styles.person} style={flip ? { scale: "-1 1" } : undefined} />
        </span>
      </span>
    </span>
  );
}
