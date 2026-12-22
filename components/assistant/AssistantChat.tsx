"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Check, Copy, RotateCcw, SendHorizontal, X } from "lucide-react";
import { Guide } from "@/components/assistant/Guide";
import { whatsappIcon } from "@/components/WhatsAppButton";
import { placeSrcSet } from "@/lib/place-image";
import { answer, ASSISTANT, openingQuestions, type Reply, type Trip } from "@/lib/assistant";
import { getTourCardImage, getTourCardTitle } from "@/lib/tour-card-images";
import { parseDays } from "@/lib/tour-meta";
import { tours } from "@/lib/tours";
import { cn } from "@/lib/utils";
import { createWhatsAppUrl, tourBookingMessage } from "@/lib/whatsapp";

const MarkdownReply = dynamic(() => import("@/components/assistant/MarkdownReply"));

type Message = { id: number; from: "you" | "assistant"; text: string; reply?: Reply; markdown?: boolean };

const CHAT_KEY = "twm-assistant-chat";
const apiBase = process.env.NEXT_PUBLIC_CHAT_API_URL?.trim().replace(/\/+$/, "") ?? "";

/** The AI service, when there is one. A local address only counts while the site itself runs locally. */
function aiUrl() {
  if (!apiBase) return null;
  const local = /\/\/(localhost|127\.0\.0\.1)/;
  return local.test(apiBase) && !local.test(window.location.origin) ? null : `${apiBase}/api/chat`;
}

async function askAi(url: string, message: string, signal: AbortSignal): Promise<string | null> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
    });
    const data = (await response.json()) as { answer?: string };
    const text = response.ok ? data.answer?.trim() : "";
    // The service has its own way of saying "I don't know"; ours is better then.
    return text && !/don.t have this information/i.test(text) ? text : null;
  } catch {
    return null;
  }
}

function restore(): Message[] {
  try {
    const saved: unknown = JSON.parse(window.sessionStorage.getItem(CHAT_KEY) ?? "[]");
    return Array.isArray(saved) ? (saved as Message[]).filter((item) => typeof item?.text === "string") : [];
  } catch {
    return [];
  }
}

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

function hello() {
  const hour = new Date().getHours();
  return hour >= 5 && hour < 12 ? "Good morning" : hour >= 12 && hour < 17 ? "Good afternoon" : "Good evening";
}

export default function AssistantChat({
  sheet,
  style,
  hidden,
  visible,
  onClose,
  onBusy,
  onReply,
}: {
  /** Phones: a sheet with the guide in its header, because it covers the ball. */
  sheet: boolean;
  style: CSSProperties;
  /** Out of sight while the ball is dragged. */
  hidden: boolean;
  /** The chat stays mounted when minimised, so a reply can still arrive. */
  visible: boolean;
  onClose: () => void;
  onBusy: (busy: boolean) => void;
  onReply: (found: boolean) => void;
}) {
  const pathname = usePathname();
  const pageTour = pathname.match(/^\/tours\/([^/]+)/)?.[1];
  const [messages, setMessages] = useState<Message[]>(restore);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const last = messages.at(-1);

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // Storage blocked: the chat still works, it just forgets on reload.
    }
  }, [messages]);

  // On touch screens this would throw the keyboard over the suggestions.
  useEffect(() => {
    if (visible && window.matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  }, [visible]);

  // A long reply is read from its top, so bring the question to the top of the window.
  useEffect(() => {
    const box = log.current;
    if (!box || !visible) return;
    const questions = box.querySelectorAll<HTMLElement>("[data-you]");
    const question = questions[questions.length - 1];
    if (question) box.scrollTo({ top: question.offsetTop - 12, behavior: "smooth" });
  }, [messages, busy, visible]);

  async function send(question: string) {
    const content = question.trim();
    if (!content || busy) return;
    const controller = new AbortController();
    request.current = controller;
    const trip: Trip = messages.findLast((item) => item.reply)?.reply?.trip ?? {};
    const id = (last?.id ?? 0) + 1;
    setMessages((all) => [...all, { id, from: "you", text: content }]);
    setText("");
    setBusy(true);
    onBusy(true);

    const reply = answer(content, trip, pageTour);
    const url = reply.understood ? null : aiUrl();
    // A short beat, so the reply reads as an answer and not a page flicker.
    const [fromAi] = await Promise.all([url ? askAi(url, content, controller.signal) : null, wait(550)]);
    if (controller.signal.aborted) return;

    setMessages((all) => [
      ...all,
      { id: id + 1, from: "assistant", text: fromAi ?? reply.text, markdown: Boolean(fromAi), reply: fromAi ? { ...reply, tours: [] } : reply },
    ]);
    setBusy(false);
    onBusy(false);
    onReply(reply.understood && reply.tours.length > 0);
  }

  function restart() {
    request.current?.abort();
    setBusy(false);
    onBusy(false);
    setMessages([]);
    setText("");
  }

  const iconButton = "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-white/70";
  const chip =
    "assistant-in min-h-10 rounded-full border border-line bg-white px-3.5 py-2 text-left text-sm font-semibold leading-tight text-ink transition-colors hover:border-ink hover:bg-ice disabled:opacity-60";

  return (
    <div
      id="assistant-chat"
      role="dialog"
      aria-label={`Chat with ${ASSISTANT}`}
      hidden={!visible}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
      style={style}
      className={cn(
        "assistant-panel fixed z-[80] flex flex-col overflow-hidden rounded-3xl bg-white text-ink shadow-[0_30px_80px_-20px_rgb(11_27_69/0.5),0_0_0_1px_var(--line)] [&[hidden]]:hidden",
        hidden && "invisible",
      )}
    >
      <header className="relative flex shrink-0 items-center gap-1 overflow-hidden bg-gradient-to-b from-[#8fd2f1] to-[#d9f1fb] py-3 pl-5 pr-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/journey/clouds.webp" alt="" width={1400} height={529} className="pointer-events-none absolute -bottom-10 left-1/3 w-72 max-w-none" />
        {sheet ? <Guide size="3rem" mood={busy ? "thinking" : "open"} className="mr-3 mt-1" /> : null}
        <div className="relative min-w-0 flex-1 leading-tight">
          <p className="text-xl font-extrabold tracking-tight">{ASSISTANT}</p>
          <p className="truncate text-sm">{busy ? "Looking it up" : "Automated guide to our tours"}</p>
        </div>
        <button type="button" onClick={restart} aria-label="Start a new chat" title="New chat" className={cn(iconButton, "relative")}>
          <RotateCcw className="h-[1.125rem] w-[1.125rem]" aria-hidden />
        </button>
        <button type="button" onClick={onClose} aria-label="Close chat" className={cn(iconButton, "relative")}>
          <X className="h-5 w-5" aria-hidden />
        </button>
      </header>

      <div
        ref={log}
        role="log"
        aria-label="Chat messages"
        data-lenis-prevent
        className="scrollbar-luxe relative flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain bg-ice p-4"
      >
        {messages.length === 0 ? (
          <div>
            <p className="text-balance text-2xl font-extrabold leading-tight tracking-tight">{hello()}. Where shall we go?</p>
            <p className="mt-2 text-ink-soft">Ask about tours, prices, pickup points or hiring a coaster, in English or Roman Urdu.</p>
            <div className="mt-4 grid gap-2">
              {openingQuestions(pathname).map((question, i) => (
                <button
                  key={question}
                  type="button"
                  disabled={busy}
                  onClick={() => void send(question)}
                  style={{ "--i": i } as CSSProperties}
                  className="assistant-in group flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 text-left font-semibold transition-colors hover:border-ink"
                >
                  {question}
                  <ArrowRight className="h-4 w-4 shrink-0 text-signal transition-transform group-hover:translate-x-0.5" aria-hidden />
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {messages.map((message) =>
          message.from === "you" ? (
            <p key={message.id} data-you dir="auto" className="assistant-in ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-white">
              <span className="sr-only">You: </span>
              {message.text}
            </p>
          ) : (
            <Answer key={message.id} message={message} latest={message === last && !busy} chip={chip} onAsk={(question) => void send(question)} onLeave={sheet ? onClose : undefined} />
          ),
        )}

        {busy ? (
          <p role="status" className="assistant-typing mr-auto flex gap-1.5 rounded-2xl rounded-tl-md bg-white px-4 py-4">
            <span className="sr-only">{ASSISTANT} is looking it up</span>
            <i /><i /><i />
          </p>
        ) : null}
        {/* Room for the newest question to reach the top. */}
        {messages.length ? <div aria-hidden className="min-h-2 shrink-0" /> : null}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void send(text);
        }}
        className="shrink-0 border-t border-line bg-white p-3 pb-2"
      >
        <div className="flex gap-2">
          <label htmlFor="assistant-input" className="sr-only">Message {ASSISTANT}</label>
          <input
            ref={input}
            id="assistant-input"
            type="text"
            dir="auto"
            autoComplete="off"
            enterKeyHint="send"
            maxLength={300}
            value={text}
            placeholder="Ask about a trip"
            onChange={(event) => setText(event.target.value)}
            className="h-11 min-w-0 flex-1 rounded-full border-[1.5px] border-line bg-white px-4 text-base placeholder:text-ink-soft focus:border-ink focus:outline-none!"
          />
          <button
            type="submit"
            disabled={busy || !text.trim()}
            aria-label="Send message"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-signal text-white transition-colors hover:bg-signal-deep disabled:bg-ice disabled:text-ink-soft"
          >
            <SendHorizontal className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <p className="mt-1.5 text-center text-xs text-ink-soft">Confirm dates and seats with the team on WhatsApp.</p>
      </form>
    </div>
  );
}

function Answer({
  message,
  latest,
  chip,
  onAsk,
  onLeave,
}: {
  message: Message;
  latest: boolean;
  chip: string;
  onAsk: (question: string) => void;
  onLeave?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const reply = message.reply;
  const cards = reply?.tours.flatMap((slug) => tours.find((tour) => tour.slug === slug) ?? []) ?? [];

  async function copy() {
    try {
      await navigator.clipboard.writeText([message.text, ...(reply?.list ?? [])].join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked: nothing to undo.
    }
  }

  return (
    <div className="mr-auto grid w-full min-w-0 gap-2">
      <div className="assistant-in group relative mr-auto max-w-[94%] break-words rounded-2xl rounded-tl-md bg-white py-3 pl-4 pr-10">
        <span className="sr-only">{ASSISTANT}: </span>
        {message.markdown ? <MarkdownReply text={message.text} /> : <p dir="auto">{message.text}</p>}
        {reply?.list && !message.markdown ? (
          <ul className="mt-2 grid list-disc gap-1 pl-4 text-[0.9375rem] leading-snug marker:text-signal">
            {reply.list.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        ) : null}
        <button type="button" onClick={copy} aria-label={copied ? "Copied" : "Copy this answer"} className="absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-ice hover:text-ink">
          {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
        </button>
      </div>

      {cards.map((tour, i) => {
        const title = getTourCardTitle(tour);
        const photo = getTourCardImage(tour);
        return (
          <div key={tour.slug} style={{ "--i": i + 1 } as CSSProperties} className="assistant-in group flex items-center gap-3 rounded-2xl border border-line bg-white p-2 pr-3 transition-colors hover:border-ink">
            <Link href={`/tours/${tour.slug}`} onClick={onLeave} className="flex min-w-0 flex-1 items-center gap-3">
              <span className="relative h-16 w-[4.5rem] shrink-0 overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo} srcSet={placeSrcSet(photo)} sizes="72px" alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="line-clamp-2 font-bold">{title}</span>
                <span className="mt-1 block text-sm text-ink-soft">
                  {parseDays(tour.duration)} days, <strong className="text-ink">{tour.pricePerHead}</strong>
                </span>
              </span>
            </Link>
            <a href={createWhatsAppUrl(tourBookingMessage(title))} target="_blank" rel="noreferrer" aria-label={`Book ${title} on WhatsApp`} className="shrink-0 rounded-full bg-signal px-3.5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-signal-deep">
              Book
            </a>
          </div>
        );
      })}

      {reply?.link ? (
        <a
          href={reply.link.href}
          {...(reply.link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
          className="assistant-in mr-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 font-bold text-white"
        >
          {reply.link.label}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </a>
      ) : null}
      {reply?.whatsapp ? (
        <a href={createWhatsAppUrl(reply.whatsapp)} target="_blank" rel="noreferrer" className="assistant-in mr-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 font-bold text-white transition-colors hover:bg-[#1b3273]">
          <Image src={whatsappIcon} alt="" width={20} height={20} />
          Send on WhatsApp
        </a>
      ) : null}

      {latest && reply?.ask.length ? (
        <div className="mt-1 flex flex-wrap gap-2">
          {[...new Set(reply.ask)].map((question, i) => (
            <button key={question} type="button" onClick={() => onAsk(question)} style={{ "--i": i + 2 } as CSSProperties} className={chip}>
              {question}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
