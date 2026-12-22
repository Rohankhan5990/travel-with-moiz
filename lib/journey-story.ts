/**
 * The scroll story behind the homepage hero, as plain numbers.
 * Both renderers read from here: Three.js (lib/journey-scene) and the flat image fallback.
 */

/** The relief images are 3:2 with transparent backgrounds. Points below are fractions of the image. */
export const RELIEF_ASPECT = 1.5;

/** Smaller files for phones, picked by the same width in the markup and the 3D scene. */
export const PHONE_QUERY = "(max-width: 899px)";
export const phoneSrc = (src: string) => src.replace(".webp", "-1100.webp");

export const reliefs = {
  hero: "/images/journey/karakoram.webp",
  heroDepth: "/images/journey/karakoram-depth.webp",
  route: "/images/journey/route.webp",
  routeDepth: "/images/journey/route-depth.webp",
};

/** Road from Lahore to Khunjerab over the route image, in its 1536 x 1024 pixel space. */
const ROAD_PX: [number, number][] = [
  [472, 752],
  [506, 730],
  [548, 712],
  [606, 682],
  [668, 646],
  [716, 602],
  [776, 622],
  [842, 664],
  [918, 668],
  [984, 640],
  [1046, 614],
  [1118, 596],
  [1168, 548],
  [1152, 492],
  [1138, 438],
  [1186, 388],
  [1236, 340],
  [1262, 296],
  [1318, 258],
];

export const roadPoints = ROAD_PX.map(([x, y]) => [x / 1536, y / 1024] as const);

/** Index into roadPoints for each stop. */
export const stopIndexes = [0, 5, 10, 18];

/** Same road as an SVG path for the flat fallback: Catmull-Rom converted to Béziers. */
export const roadPath = ROAD_PX.reduce((d, point, i, all) => {
  if (i === 0) return `M${point[0]} ${point[1]}`;
  const p0 = all[Math.max(0, i - 2)];
  const p1 = all[i - 1];
  const p3 = all[Math.min(all.length - 1, i + 1)];
  const c1 = [p1[0] + (point[0] - p0[0]) / 6, p1[1] + (point[1] - p0[1]) / 6];
  const c2 = [point[0] - (p3[0] - p1[0]) / 6, point[1] - (p3[1] - p1[1]) / 6];
  return `${d} C${[...c1, ...c2, ...point].map((n) => n.toFixed(1)).join(" ")}`;
}, "");

/** Scroll windows (0 to 1) while each stop is in focus. */
export const stopWindows = [
  [0.27, 0.4],
  [0.44, 0.57],
  [0.61, 0.74],
  [0.78, 0.9],
] as const;

/** The section heading shows over the whole route, before the first stop and after the last. */
export const titleVisible = (p: number) => (p > 0.13 && p < 0.22) || p > 0.95;

export const activeStop = (p: number) => stopWindows.findIndex(([from, to]) => p >= from && p < to);

export type Pose = {
  /** Offset of the image centre from the stage centre, in px (y down). */
  x: number;
  y: number;
  scale: number;
  opacity: number;
  /** Radians. */
  tiltX: number;
  tiltY: number;
};

export type Box = { x: number; y: number; width: number; height: number };

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (n: number, from: number, to: number) => {
  const t = clamp01((n - from) / (to - from));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** Text beside the model rather than above it. Same test as the media query in globals.css. */
const isWide = ({ width, height }: { width: number; height: number }) => width >= 700 && width / height >= 1.2;

/** Hero relief: drifts up and towards the viewer as the page starts to scroll. */
export function heroPose(p: number, rest: Box, stageHeight: number): Pose {
  const t = ease(p, 0, 0.17);
  return {
    x: rest.x,
    y: rest.y - t * stageHeight * 1.12,
    scale: 1 + t * 0.12,
    opacity: 1,
    tiltX: t * 0.24,
    tiltY: mix(-0.05, 0.05, t),
  };
}

/** Route relief: rises into place, then leans in on one stop after another, then pulls back. */
export function routePose(p: number, rest: Box, stage: { width: number; height: number }): Pose {
  const phone = !isWide(stage);
  const rise = 1 - ease(p, 0, 0.17); // Same window as heroPose, so one follows the other up.
  const zoom = phone ? Math.min(2.6, (stage.height * 0.87) / rest.height) : 1.62;
  const focus = phone ? { x: 0, y: -stage.height * 0.13 } : { x: stage.width * 0.14, y: stage.height * 0.03 };

  const poseFor = (stop: number) => {
    const [u, v] = roadPoints[stopIndexes[stop]];
    return {
      x: focus.x - (u - 0.5) * rest.width * zoom,
      // Khunjerab is at the top edge of the model, so it sits higher on screen.
      y: focus.y - (!phone && stop === 3 ? stage.height * 0.13 : 0) - (v - 0.5) * rest.height * zoom,
      scale: zoom,
      tiltY: 0.07 - stop * 0.045,
    };
  };

  let x = rest.x;
  let y = rest.y;
  let scale = 1;
  let tiltY = 0.03;
  stopWindows.forEach(([start], i) => {
    const t = ease(p, i === 0 ? 0.2 : stopWindows[i - 1][1] - 0.02, start + 0.03);
    const to = poseFor(i);
    x = mix(x, to.x, t);
    y = mix(y, to.y, t);
    scale = mix(scale, to.scale, t);
    tiltY = mix(tiltY, to.tiltY, t);
  });
  const out = ease(p, 0.89, 0.98);
  return {
    x: mix(x, rest.x, out),
    y: mix(y, rest.y, out) + rise * stage.height * (phone ? 0.95 : 1),
    scale: mix(scale, 1, out),
    opacity: 1,
    tiltX: rise * -0.3,
    tiltY: mix(tiltY, 0, out),
  };
}

/** How much of the red road is drawn, given each stop's distance along it (0 to 1). */
export function roadProgress(p: number, stopsAt: number[]) {
  let drawn = 0;
  stopWindows.forEach(([start], i) => {
    if (i === 0) return;
    drawn = mix(drawn, stopsAt[i], ease(p, stopWindows[i - 1][1] - 0.02, start + 0.02));
  });
  return drawn;
}

/** Pins behind the text card are hidden; a stop's pin shows once the road reaches it. */
export function pinVisible(p: number, stop: number) {
  const active = activeStop(p);
  if (active > stop) return false;
  return p > stopWindows[stop][0] - 0.03;
}
