import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** Heights in metres along the Naran road; `at` is the position across the chart in percent. */
const stops = [
  { name: "Lahore", metres: 217, at: 9 },
  { name: "Naran", metres: 2409, at: 27 },
  { name: "Babusar", metres: 4173, at: 42 },
  { name: "Chilas", metres: 1265, at: 57 },
  { name: "Hunza", metres: 2438, at: 74 },
  { name: "Khunjerab", metres: 4693, at: 87 },
];

const y = (metres: number) => 100 - (metres / 5600) * 100;
const curve = [{ metres: 190, at: 0 }, ...stops, { metres: 4400, at: 100 }];
const line = curve.reduce((d, point, i) => {
  if (i === 0) return `M0 ${y(point.metres)}`;
  const before = curve[i - 1];
  const middle = (before.at + point.at) / 2;
  return `${d} C${middle} ${y(before.metres)} ${middle} ${y(point.metres)} ${point.at} ${y(point.metres)}`;
}, "");

export function ClimbProfile() {
  return (
    <section aria-labelledby="climb-title" className="overflow-hidden bg-ink-deep pt-14 text-white sm:pt-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 id="climb-title" className="display text-[2.75rem] sm:text-[3.5rem] lg:text-[4rem]">
            Climb from 217
            <br />
            to 4,693 metres
          </h2>
          <div className="max-w-sm">
            <p className="leading-relaxed text-white/85">
              The Hunza road through Naran goes over Babusar Top, down to the Indus and up again to the China border.
            </p>
            <Link href="/tours/hunza-naltar-china-border-5-days-naran" className="btn btn-white mt-4">
              See this route <ArrowRight className="h-5 w-5" aria-hidden />
            </Link>
          </div>
        </div>
      </div>

      <div className="climb relative mt-12 h-[15rem] sm:mt-4 sm:h-[21rem]">
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id="climb-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#14b4c8" stopOpacity="0.75" />
              <stop offset="1" stopColor="#14b4c8" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <g className="climb-draw">
            <path d={`${line} V100 H0 Z`} fill="url(#climb-fill)" />
            <path d={line} fill="none" stroke="#fff" strokeWidth={4} vectorEffect="non-scaling-stroke" />
          </g>
        </svg>
        <ol>
          {stops.map((stop) => (
            <li
              key={stop.name}
              className="absolute flex -translate-x-1/2 max-sm:nth-4:hidden -translate-y-full flex-col items-center text-center"
              style={{ left: `${stop.at}%`, top: `${y(stop.metres)}%` }}
            >
              <span className="display text-xl leading-none sm:text-[2.5rem]">{stop.name}</span>
              <span className="mt-1 whitespace-nowrap text-xs font-semibold text-white/85 sm:text-base">
                {stop.metres.toLocaleString("en")} m
              </span>
              <span className="-mb-2 mt-2 h-4 w-4 rounded-full border-[3px] border-white bg-signal sm:-mb-2.5 sm:h-5 sm:w-5" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
