import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import ffmpegPath from "ffmpeg-static";

const root = process.cwd();
const outputDir = path.join(root, "public", "social");
const output = path.join(outputDir, "travel-with-moiz-20s-ad.mp4");
const font = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf";
const bold = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";

fs.mkdirSync(outputDir, { recursive: true });

const inputs = [
  ["-loop", "1", "-t", "4.8", "-i", "public/images/brand/background.jpg"],
  ["-loop", "1", "-t", "4.8", "-i", "public/images/pakistan-places-images/huzan.webp"],
  [
    "-loop",
    "1",
    "-t",
    "4.8",
    "-i",
    "public/images/pakistan-places-images/07-Days-Tour--Skardu-Deosai-National-Park-Pakistan-1606385403579.webp",
  ],
  ["-ss", "7", "-t", "4.8", "-i", "public/reviews-videos/kashmir-keran-tour.mp4"],
  ["-loop", "1", "-t", "4.8", "-i", "public/images/pakistan-places-images/Fairy-Meadows-trek.webp"],
  ["-loop", "1", "-t", "20", "-i", "public/images/brand/travelwithmoiz.webp"],
].flat();

const common =
  "scale=1200:2134:force_original_aspect_ratio=increase,crop=1080:1920," +
  "eq=saturation=1.12:contrast=1.05:brightness=-0.03," +
  "drawbox=x=0:y=0:w=iw:h=ih:color=black@0.18:t=fill," +
  "drawbox=x=0:y=0:w=iw:h=420:color=black@0.42:t=fill," +
  "drawbox=x=0:y=1450:w=iw:h=470:color=black@0.5:t=fill";

const title = (text, y, size = 82) =>
  `drawtext=fontfile=${bold}:text='${text}':fontcolor=white:fontsize=${size}:` +
  `x=(w-text_w)/2:y=${y}:borderw=3:bordercolor=black@0.35`;

const gold = (text, y, size = 42) =>
  `drawtext=fontfile=${bold}:text='${text}':fontcolor=#F0C96A:fontsize=${size}:` +
  `x=(w-text_w)/2:y=${y}:borderw=2:bordercolor=black@0.35`;

const body = (text, y, size = 38) =>
  `drawtext=fontfile=${font}:text='${text}':fontcolor=white:fontsize=${size}:` +
  `x=(w-text_w)/2:y=${y}:borderw=2:bordercolor=black@0.35`;

const filter = [
  `[0:v]${common},zoompan=z='min(zoom+0.0007,1.10)':d=144:s=1080x1920:fps=30,` +
    `${gold("EXPLORE NORTHERN PAKISTAN", 185)},${title("PAKISTAN IS", 1425)},` +
    `${title("CALLING", 1515, 105)},${body("Answer with an unforgettable journey", 1650)}[v0]`,
  `[1:v]${common},zoompan=z='min(zoom+0.0008,1.11)':x='iw/2-(iw/zoom/2)':d=144:s=1080x1920:fps=30,` +
    `${gold("YOUR NEXT ADVENTURE", 185)},${title("HUNZA  •  SKARDU", 1450, 70)},` +
    `${title("KASHMIR", 1540, 96)},${body("Mountains. Lakes. Memories.", 1675)}[v1]`,
  `[2:v]${common},zoompan=z='min(zoom+0.0007,1.10)':x='iw/2-(iw/zoom/2)':d=144:s=1080x1920:fps=30,` +
    `${gold("TRAVEL YOUR WAY", 185)},${title("GROUP TOURS", 1440, 88)},` +
    `${title("FAMILY TRIPS", 1535, 82)},${body("Custom journeys made simple", 1670)}[v2]`,
  `[3:v]${common},drawbox=x=0:y=0:w=iw:h=620:color=black@0.98:t=fill,fps=30,` +
    `${gold("REAL TRAVELERS", 300)},${title("REAL MOMENTS", 1460, 88)},` +
    `${body("Comfortable trips. Clear plans. Easy booking.", 1600, 34)}[v3]`,
  `[4:v]${common},zoompan=z='min(zoom+0.0008,1.11)':x='iw/2-(iw/zoom/2)':d=144:s=1080x1920:fps=30,` +
    `${gold("READY TO GO?", 320)},${title("BOOK YOUR TOUR", 1410, 82)},` +
    `${title("TODAY", 1500, 105)},${body("travelwithmoiz.com", 1640, 48)},` +
    `${body("WhatsApp 0322 4294542", 1715, 38)}[v4]`,
  "[v0][v1]xfade=transition=fade:duration=1:offset=3.8[x1]",
  "[x1][v2]xfade=transition=fade:duration=1:offset=7.6[x2]",
  "[x2][v3]xfade=transition=fade:duration=1:offset=11.4[x3]",
  "[x3][v4]xfade=transition=fade:duration=1:offset=15.2[base]",
  "[5:v]scale=150:150[logo]",
  "[base][logo]overlay=x=(W-w)/2:y=112:enable='between(t,15.2,20)'," +
    "drawbox=x=250:y=1790:w=580:h=76:color=#07543E@0.95:t=fill:enable='between(t,15.2,20)'," +
    `drawtext=fontfile=${bold}:text='MESSAGE US ON WHATSAPP':fontcolor=white:fontsize=30:` +
    "x=(w-text_w)/2:y=1810:enable='between(t,15.2,20)',format=yuv420p[outv]",
  "aevalsrc='0.035*sin(2*PI*110*t)+0.025*sin(2*PI*164.81*t)+0.02*sin(2*PI*220*t)':" +
    "s=48000:d=20,lowpass=f=1200,afade=t=in:st=0:d=1.5,afade=t=out:st=18:d=2[aout]",
].join(";");

const result = spawnSync(
  ffmpegPath,
  [
    "-y",
    ...inputs,
    "-filter_complex",
    filter,
    "-map",
    "[outv]",
    "-map",
    "[aout]",
    "-t",
    "20",
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "20",
    "-profile:v",
    "high",
    "-level",
    "4.1",
    "-movflags",
    "+faststart",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    output,
  ],
  { cwd: root, stdio: "inherit" },
);

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

console.info(`Created ${path.relative(root, output)}`);
