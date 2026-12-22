"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { asideClass, useStepAside } from "@/components/FloatingWhatsApp";
import { Guide, type GuideMood } from "@/components/assistant/Guide";
import { anchorToPoint, clampPoint, parseAnchor, placePanel, pointToAnchor, type Anchor, type Point, type Viewport } from "@/lib/chat-placement";
import { cn } from "@/lib/utils";

/** The chat and the tour data it answers from load on the first press. */
const loadChat = () => import("@/components/assistant/AssistantChat");
const AssistantChat = dynamic(loadChat, { ssr: false });

const SPOT_KEY = "twm-assistant-spot";
const HELLO_KEY = "twm-assistant-hello";
/** Travel in px before a press counts as a drag. */
const DRAG_FROM = 6;

function read(store: "localStorage" | "sessionStorage", key: string) {
  try {
    return window[store].getItem(key);
  } catch {
    return null;
  }
}

function write(store: "localStorage" | "sessionStorage", key: string, value: string | null) {
  try {
    if (value === null) window[store].removeItem(key);
    else window[store].setItem(key, value);
  } catch {
    // Storage blocked: the guide simply forgets its spot.
  }
}

function screen(): Viewport {
  const view = window.visualViewport;
  return { width: document.documentElement.clientWidth, height: view?.height ?? window.innerHeight };
}

/** Moiz Assistant: a floating guide you can drag anywhere, with a chat about the tours. */
export function ChatbotWidget() {
  const onTourPage = usePathname().startsWith("/tours/");
  const { ref: ball, aside } = useStepAside<HTMLButtonElement>();
  const [view, setView] = useState<Viewport>(screen);
  const [spot, setSpot] = useState<Anchor | null>(() => parseAnchor(read("localStorage", SPOT_KEY)));
  const [drag, setDrag] = useState<{ point: Point; lean: number } | null>(null);
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<GuideMood | null>(null);
  const [unseen, setUnseen] = useState(false);
  const [greeting, setGreeting] = useState(false);
  const press = useRef<{ x: number; y: number; from: Point; last: Point; moved: boolean } | null>(null);
  const skipClick = useRef(false);
  const openNow = useRef(false);

  const phone = view.width < 640;
  const size = phone ? 60 : 76;
  // The booking bar on tour pages, and the WhatsApp button everywhere else.
  const bar = onTourPage && view.width < 1024 ? 84 : 0;
  const homeLift = onTourPage ? bar : phone ? 64 : 84;
  const home = clampPoint({ x: view.width, y: view.height }, size, view, homeLift);
  const clearOfWhatsApp = (point: Point): Point =>
    !onTourPage && point.x > view.width - size - 76 && point.y > home.y ? { ...point, y: home.y } : point;
  const rest = spot ? clearOfWhatsApp(anchorToPoint(spot, size, view, bar)) : home;
  const at = drag?.point ?? rest;

  const panel = placePanel(at, size, view);
  const panelStyle: CSSProperties = phone
    ? { left: 8, right: 8, bottom: `calc(100dvh - ${view.height}px + 8px)`, height: Math.min(640, view.height - 16), transformOrigin: "100% 100%" }
    : { left: panel.left, top: panel.top, width: panel.width, height: panel.height, transformOrigin: panel.origin };

  useEffect(() => {
    openNow.current = open;
  }, [open]);

  useEffect(() => {
    const measure = () => setView(screen());
    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
    };
  }, []);

  // One hello per visit, once the page has settled. On a phone it would cover the 3D journey, so it waits until that is over.
  useEffect(() => {
    if (read("sessionStorage", HELLO_KEY)) return;
    let show = 0;
    let hide = 0;
    const greet = () => {
      show = window.setTimeout(() => {
        write("sessionStorage", HELLO_KEY, "1");
        if (openNow.current) return;
        setGreeting(true);
        setFlash("wave");
        hide = window.setTimeout(() => setGreeting(false), 8000);
      }, 2500);
    };
    const journey = screen().width < 640 ? document.querySelector(".journey") : null;
    const watch = new IntersectionObserver(([entry]) => {
      window.clearTimeout(show);
      if (entry.isIntersecting) return;
      watch.disconnect();
      greet();
    });
    if (journey) watch.observe(journey);
    else greet();
    return () => {
      watch.disconnect();
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  useEffect(() => {
    if (!flash) return;
    const done = window.setTimeout(() => setFlash(null), 1300);
    return () => window.clearTimeout(done);
  }, [flash]);

  function settle(point: Point | null) {
    const next = point && pointToAnchor(point, view);
    setSpot(next);
    write("localStorage", SPOT_KEY, next && JSON.stringify(next));
  }

  function toggle() {
    setGreeting(false);
    setUnseen(false);
    setStarted(true);
    setOpen(!open);
  }

  function close() {
    setOpen(false);
    window.setTimeout(() => ball.current?.focus({ preventScroll: true }), 30);
  }

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    press.current = { x: event.clientX, y: event.clientY, from: rest, last: rest, moved: false };
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    const p = press.current;
    if (!p) return;
    const dx = event.clientX - p.x;
    const dy = event.clientY - p.y;
    if (!p.moved && Math.hypot(dx, dy) < DRAG_FROM) return;
    p.moved = true;
    setGreeting(false);
    const point = clampPoint({ x: p.from.x + dx, y: p.from.y + dy }, size, view, bar);
    const step = point.x - p.last.x;
    p.last = point;
    setDrag((now) => ({ point, lean: step ? Math.sign(step) : (now?.lean ?? 0) }));
  }

  function onPointerEnd() {
    const p = press.current;
    press.current = null;
    if (!p?.moved) return;
    // The click that ends a drag is not a press.
    skipClick.current = true;
    window.setTimeout(() => (skipClick.current = false), 0);
    settle(clearOfWhatsApp(p.last));
    setDrag(null);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const step = event.shiftKey ? 48 : 16;
    const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (event.key === "Home") settle(null);
    else if (move) settle(clearOfWhatsApp(clampPoint({ x: rest.x + move[0], y: rest.y + move[1] }, size, view, bar)));
    else return;
    event.preventDefault();
  }

  const mood: GuideMood = drag ? "dragging" : busy ? "thinking" : (flash ?? (open ? "open" : "idle"));
  const onRight = at.x + size / 2 >= view.width / 2;
  // It gives way to page content only from its own corner; a spot you chose is respected.
  const stepAside = aside && !spot && !drag && !open && !greeting && !unseen;

  return (
    <>
      {started ? (
        <AssistantChat
          sheet={phone}
          style={panelStyle}
          hidden={Boolean(drag)}
          visible={open}
          onClose={close}
          onBusy={setBusy}
          onReply={(found) => {
            if (found) setFlash("cheer");
            if (!openNow.current) setUnseen(true);
          }}
        />
      ) : null}

      <div style={{ left: at.x, top: at.y }} className={cn("group/guide fixed z-40 transition-[opacity,visibility] duration-200", (stepAside || (open && phone)) && asideClass)}>
        <button
          ref={ball}
          type="button"
          aria-expanded={open}
          aria-controls={started ? "assistant-chat" : undefined}
          aria-label={open ? "Close chat with Moiz Assistant" : `${unseen ? "New reply. " : ""}Chat with Moiz Assistant, our automated tour guide`}
          aria-describedby="assistant-hint"
          onPointerEnter={() => void loadChat()}
          onFocus={() => void loadChat()}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onKeyDown={onKeyDown}
          onClick={() => {
            if (skipClick.current) skipClick.current = false;
            else toggle();
          }}
          style={
            {
              width: size,
              height: size,
              ...(drag ? { "--lean": drag.lean } : {}),
            } as CSSProperties
          }
          className={cn("relative block touch-none select-none rounded-full", drag ? "cursor-grabbing" : "cursor-pointer")}
        >
          <Guide size={`${size}px`} mood={mood} flip={!onRight} />
          {open ? (
            <span aria-hidden className="absolute -right-0.5 bottom-0 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-white shadow-lift">
              <X className="h-3.5 w-3.5" strokeWidth={3} />
            </span>
          ) : unseen ? (
            <span aria-hidden className="absolute right-0 top-1 h-4 w-4 rounded-full border-2 border-white bg-signal" />
          ) : null}
        </button>
        <span id="assistant-hint" className="sr-only">Drag it or use the arrow keys to move it. Home puts it back in the corner.</span>

        {!open && !drag ? (
          // The ball is the real control; the bubble only gives a mouse or finger a bigger target.
          <span
            aria-hidden
            onClick={greeting ? toggle : undefined}
            className={cn(
              "absolute bottom-2 w-max rounded-2xl bg-white text-ink shadow-lift transition-[opacity,visibility,transform] duration-200",
              onRight ? "right-[calc(100%+0.75rem)] origin-bottom-right rounded-br-sm" : "left-[calc(100%+0.75rem)] origin-bottom-left rounded-bl-sm",
              greeting
                ? "max-w-60 cursor-pointer px-4 py-3"
                : "invisible scale-90 px-3.5 py-2 text-sm font-bold opacity-0 group-hover/guide:visible group-hover/guide:scale-100 group-hover/guide:opacity-100",
            )}
          >
            {greeting ? (
              <>
                <span className="block font-extrabold">Assalam o alaikum! I&apos;m Moiz Assistant.</span>
                <span className="mt-0.5 block text-sm text-ink-soft">Tell me your days and budget, and I&apos;ll find your trip.</span>
              </>
            ) : unseen ? "New reply" : "Ask Moiz Assistant"}
          </span>
        ) : null}
      </div>
    </>
  );
}
