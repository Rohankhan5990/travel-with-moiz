"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GoogleRating } from "@/components/GoogleRating";
import { HeroSearch } from "@/components/home/HeroSearch";
import { PlaceImage } from "@/components/PlaceImage";
import type { JourneyScene } from "@/lib/journey-scene";
import {
  activeStop,
  heroPose,
  phoneSrc,
  PHONE_QUERY,
  pinVisible,
  reliefs,
  roadPath,
  roadPoints,
  roadProgress,
  routePose,
  stopIndexes,
  titleVisible,
  type Box,
  type Pose,
} from "@/lib/journey-story";

const photo = (name: string) => `/images/pakistan-places-images/${name}.webp`;

const stops = [
  {
    name: "Lahore",
    text: "Most group tours leave from Lahore and Islamabad. Several packages also pick up in Gujranwala and Faisalabad.",
    href: "/tours",
    link: "See departures",
  },
  {
    name: "Naran",
    text: "The Kaghan Valley road climbs to Lake Saif ul Malook, Lulusar and Babusar Top.",
    href: "/destinations/naran",
    link: "Naran tours",
    image: photo("naran-kaghan-1"),
    alt: "Naran town beside the Kunhar River",
  },
  {
    name: "Hunza",
    text: "Attabad Lake, the Passu Cones and the old forts above Karimabad.",
    href: "/destinations/hunza",
    link: "Hunza tours",
    image: photo("huzan"),
    alt: "Turquoise Attabad Lake in Hunza",
  },
  {
    name: "Khunjerab",
    text: "The road tops out at the Pakistan and China border gate, 4,693 m up.",
    href: "/tours/hunza-naltar-china-border-5-days-naran",
    link: "The China Border tour",
    image: photo("China_Border,_Pakistan_khunjrab"),
    alt: "The China border gate at Khunjerab Pass in snow",
  },
];

function canRender3d() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/** Untransformed layout box: size, and centre measured from the stage centre. */
function measure(element: HTMLElement, stage: HTMLElement): Box {
  const width = element.offsetWidth;
  const height = element.offsetHeight;
  return {
    width,
    height,
    x: element.offsetLeft + width / 2 - stage.clientWidth / 2,
    y: element.offsetTop + height / 2 - stage.clientHeight / 2,
  };
}

export function JourneyHero() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<HTMLDivElement>(null);
  const roadRef = useRef<SVGPathElement>(null);
  const pinRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current!;
    const stage = stageRef.current!;
    const canvas = canvasRef.current!;
    const heroEl = heroRef.current!;
    const routeEl = routeRef.current!;
    const roadEl = roadRef.current!;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      /* ---- State shared by the text timeline, the 3D scene and the flat fallback ---- */
      let target = 0;
      let shown = 0;
      let intro = 0;
      let inView = true;
      let cancelled = false;
      let scene: JourneyScene | null = null;
      let heroBox = measure(heroEl, stage);
      let routeBox = measure(routeEl, stage);
      const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

      const copy = [...root.querySelectorAll<HTMLElement>("[data-hero-copy]")];
      const cards = [...root.querySelectorAll<HTMLElement>("[data-stop]")];
      const cloudsEl = root.querySelector<HTMLElement>(".journey-clouds")!;
      const title = root.querySelector<HTMLElement>("[data-road-title]")!;

      const roadLength = roadEl.getTotalLength();
      const stopsAt = stopIndexes.map((index) => {
        const [u, v] = roadPoints[index];
        let best = 0;
        let bestDistance = Infinity;
        for (let i = 0; i <= 200; i++) {
          const p = roadEl.getPointAtLength((i / 200) * roadLength);
          const d = Math.hypot(p.x - u * 1536, p.y - v * 1024);
          if (d < bestDistance) [best, bestDistance] = [i / 200, d];
        }
        return best;
      });

      const cssPose = (element: HTMLElement, pose: Pose, box: Box) => {
        element.style.transform = `translate3d(${pose.x - box.x}px, ${pose.y - box.y}px, 0) scale(${pose.scale})`;
      };

      const frame = (time: number, delta: number) => {
        if (!inView) return;
        const k = 1 - Math.exp(-Math.min(delta, 50) / 130);
        shown += (target - shown) * k;
        intro = Math.min(1, intro + delta / 1500);
        pointer.sx += (pointer.x - pointer.sx) * k * 0.4;
        pointer.sy += (pointer.y - pointer.sy) * k * 0.4;

        const size = { width: stage.clientWidth, height: stage.clientHeight };
        const hero = heroPose(shown, heroBox, size.height);
        const route = routePose(shown, routeBox, size);
        const road = roadProgress(shown, stopsAt);

        if (scene) {
          const settle = Math.pow(1 - intro, 3);
          for (const pose of [hero, route]) {
            pose.tiltY += pointer.sx * 0.075 + Math.sin(time * 0.35) * 0.012;
            pose.tiltX += pointer.sy * 0.045;
          }
          hero.tiltY -= settle * 0.22;
          scene.render({ hero, route, heroBox, routeBox, road, time });
        } else {
          cssPose(heroEl, hero, heroBox);
          cssPose(routeEl, route, routeBox);
          roadEl.style.strokeDashoffset = String(1 - road);
        }

        // The headline leaves with the model at full strength; cards switch on and off, never half-faded.
        const lift = hero.y - heroBox.y;
        copy.forEach((element) => {
          element.style.transform = `translate3d(0, ${lift}px, 0)`;
          element.style.visibility = -lift > size.height * 0.95 ? "hidden" : "";
        });
        // The front clouds part to either side as the model leaves.
        cloudsEl.style.setProperty("--part", (-lift / size.height).toFixed(3));
        const active = activeStop(shown);
        cards.forEach((card, i) => {
          card.dataset.on = String(i === active);
        });
        title.dataset.on = String(titleVisible(shown));

        pinRefs.current.forEach((pin, i) => {
          if (!pin) return;
          const [u, v] = roadPoints[stopIndexes[i]];
          const at = scene
            ? scene.project(u, v)
            : {
                x: size.width / 2 + route.x + (u - 0.5) * routeBox.width * route.scale,
                y: size.height / 2 + route.y + (v - 0.5) * routeBox.height * route.scale,
              };
          pin.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0)`;
          pin.dataset.on = String(pinVisible(shown, i));
          // Near a screen edge the name slides inwards so it is never cut off; the marker stays put.
          const label = pin.querySelector<HTMLElement>(".journey-pin > span");
          if (label && at.x > 0 && at.x < size.width) {
            const reach = label.offsetWidth / 2 + 10;
            const inside = Math.min(Math.max(at.x, reach), size.width - reach);
            label.style.transform = `translateX(${(inside - at.x).toFixed(1)}px)`;
          }
        });
      };
      gsap.ticker.add(frame);

      const trigger = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          target = self.progress;
        },
        onRefresh: (self) => {
          target = self.progress;
        },
      });

      /* ---- 3D ---- */
      const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      const boot = async () => {
        const { createJourneyScene } = await import("@/lib/journey-scene");
        const lowPower = window.innerWidth < 900 || (navigator.hardwareConcurrency ?? 8) <= 4;
        const next = await createJourneyScene(canvas, lowPower);
        if (cancelled) return next.dispose();
        next.resize(stage.clientWidth, stage.clientHeight);
        scene = next;
        stage.dataset.live = "true";
      };
      // The headline and photo come first: 3D waits for a quiet moment, and on phones for the first touch.
      let bootTimer = 0;
      const start = () => {
        stopWaiting();
        // On any failure the flat images simply keep telling the same story.
        if (!saveData && canRender3d()) boot().catch(() => {});
      };
      const phone = window.matchMedia(PHONE_QUERY).matches;
      const onLoaded = () => {
        bootTimer = window.setTimeout(start, phone ? 6000 : 150);
      };
      const stopWaiting = () => {
        window.clearTimeout(bootTimer);
        window.removeEventListener("load", onLoaded);
        window.removeEventListener("touchstart", start);
        window.removeEventListener("scroll", start);
      };
      if (document.readyState === "complete") onLoaded();
      else window.addEventListener("load", onLoaded);
      window.addEventListener("touchstart", start, { passive: true });
      window.addEventListener("scroll", start, { passive: true });

      const visibility = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
      });
      visibility.observe(stage);
      const resize = new ResizeObserver(() => {
        heroBox = measure(heroEl, stage);
        routeBox = measure(routeEl, stage);
        scene?.resize(stage.clientWidth, stage.clientHeight);
      });
      resize.observe(stage);
      const onPointer = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
      };
      const onLost = () => {
        scene = null;
        delete stage.dataset.live;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });
      canvas.addEventListener("webglcontextlost", onLost);

      return () => {
        cancelled = true;
        stopWaiting();
        trigger.kill();
        gsap.ticker.remove(frame);
        visibility.disconnect();
        resize.disconnect();
        window.removeEventListener("pointermove", onPointer);
        canvas.removeEventListener("webglcontextlost", onLost);
        scene?.dispose();
        delete stage.dataset.live;
        for (const element of [heroEl, routeEl, ...copy]) element.removeAttribute("style");
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} aria-label="Northern Pakistan tours" className="journey relative">
      <div ref={stageRef} className="journey-stage relative overflow-hidden">
        <div data-hero-copy aria-hidden className="journey-sky">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/journey/clouds.webp" alt="" width={1400} height={537} decoding="async" fetchPriority="low" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/journey/clouds.webp" alt="" width={1400} height={537} decoding="async" fetchPriority="low" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/journey/clouds.webp" alt="" width={1400} height={537} decoding="async" fetchPriority="low" />
        </div>

        {/* The headline sits behind the model, so the peaks overlap it. */}
        <div data-hero-copy className="journey-headline absolute inset-x-0 z-0 px-4">
          <div className="mx-auto max-w-7xl">
            <h1 className="display text-ink">
              <span className="block text-(length:--hero-size) leading-[0.84]">
                <span className="block">Go where</span>
                <span className="block">the road ends</span>
              </span>
              <span className="mt-4 block max-w-[19rem] font-sans text-lg font-semibold normal-case leading-snug tracking-tight sm:text-xl lg:mt-6">
                Northern Pakistan tours from Lahore and Islamabad
              </span>
            </h1>
          </div>
        </div>

        <div ref={heroRef} className="relief relief-hero">
          <picture>
            <source media={PHONE_QUERY} srcSet={phoneSrc(reliefs.hero)} />
            <img
              src={reliefs.hero}
              alt="Model of a Karakoram valley: a turquoise lake below snow peaks, with a road along the shore"
              width={1536}
              height={1024}
              fetchPriority="high"
            />
          </picture>
        </div>
        <div ref={routeRef} className="relief relief-route">
          <picture>
            <source media={PHONE_QUERY} srcSet={phoneSrc(reliefs.route)} />
            <img
              src={reliefs.route}
              alt="Model of the route from Lahore's plains through green hills to the snow peaks at Khunjerab"
              width={1536}
              height={1024}
              fetchPriority="low"
            />
          </picture>
          <svg viewBox="0 0 1536 1024" fill="none" aria-hidden>
            <path ref={roadRef} d={roadPath} pathLength={1} stroke="#e0182d" strokeWidth={8} strokeLinecap="round" />
          </svg>
        </div>
        <canvas ref={canvasRef} aria-hidden className="journey-canvas" />

        <ul aria-hidden className="journey-pins">
          {stops.map((stop, i) => (
            <li
              key={stop.name}
              ref={(el) => {
                pinRefs.current[i] = el;
              }}
              style={{ "--u": roadPoints[stopIndexes[i]][0], "--v": roadPoints[stopIndexes[i]][1] } as React.CSSProperties}
            >
              <span className="journey-pin">
                <svg viewBox="0 0 32 42" width={32} height={42}>
                  <path d="M16 41C16 41 30 25.6 30 15.6 30 7.6 23.7 1.5 16 1.5S2 7.6 2 15.6C2 25.6 16 41 16 41Z" fill="#d3142a" stroke="#fff" strokeWidth={2} />
                  <circle cx={16} cy={15.5} r={5.5} fill="#fff" />
                </svg>
                <span>{stop.name}</span>
              </span>
            </li>
          ))}
        </ul>

        <div data-hero-copy aria-hidden className="journey-clouds">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/journey/clouds.webp" alt="" width={1400} height={537} decoding="async" fetchPriority="low" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/journey/clouds.webp" alt="" width={1400} height={537} decoding="async" fetchPriority="low" />
        </div>

        <div data-hero-copy className="journey-search absolute inset-x-0 z-30 px-4">
          <div className="mx-auto max-w-7xl">
            <HeroSearch />
          </div>
        </div>

        <div data-hero-copy className="journey-actions absolute inset-x-0 z-20 px-4">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap gap-3">
              <a href="#trip-planner" className="btn btn-primary">
                Plan your trip
              </a>
              <Link href="/tours" className="btn btn-outline">
                See all tours
              </Link>
            </div>
            <GoogleRating className="mt-4" />
          </div>
        </div>

        <div className="journey-stops z-20 px-4">
          <div className="relative mx-auto h-full max-w-7xl">
            <div data-road-title className="absolute left-0 top-28 sm:top-36">
              <h2 className="display max-w-[11ch] text-5xl text-ink sm:text-[3.5rem] lg:text-[4rem]">Follow the road north</h2>
            </div>
            <ol>
              {stops.map((stop) => (
                <li key={stop.name} data-stop className="journey-card">
                  {stop.image ? (
                    <div className="relative h-28 overflow-hidden sm:h-40">
                      <PlaceImage src={stop.image} alt={stop.alt} sizes="24rem" />
                    </div>
                  ) : null}
                  <div className="p-4 sm:p-5">
                    <h3 className="display text-[2.5rem] text-ink sm:text-5xl">{stop.name}</h3>
                    <p className="mt-2 leading-relaxed text-ink-soft">{stop.text}</p>
                    <Link href={stop.href} className="link relative mt-3 after:absolute after:inset-x-0 after:-inset-y-2.5 inline-flex items-center gap-1.5 font-bold text-ink sm:mt-3">
                      {stop.link} <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
