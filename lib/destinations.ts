import type { Region } from "@/lib/tour-meta";
import { getTourRegions } from "@/lib/tour-meta";
import type { Tour } from "@/lib/tour-types";
import { tours } from "@/lib/tours";

const photo = (name: string) => `/images/pakistan-places-images/${name}.webp`;

export type Destination = {
  slug: string;
  name: string;
  region: Region;
  tagline: string;
  image: string;
  imageAlt: string;
  /** Keeps the subject in frame when a tile crops the photo to portrait. */
  imageClass?: string;
  photos: { src: string; alt: string }[];
  intro: string;
  highlights: { title: string; text: string }[];
};

export const destinations: Destination[] = [
  {
    slug: "hunza",
    name: "Hunza",
    region: "Hunza",
    tagline: "Attabad Lake, Passu Cones and old forts",
    image: photo("huzan"),
    imageAlt: "Turquoise Attabad Lake between bare cliffs in Hunza",
    photos: [
      { src: photo("passu-8"), alt: "The road running towards the Passu Cones in upper Hunza" },
      { src: photo("China_Border,_Pakistan_khunjrab"), alt: "The China border gate at Khunjerab Pass in snow" },
    ],
    intro:
      "Hunza sits on the Karakoram Highway in Gilgit-Baltistan. Our Hunza tours take in the lake at Attabad, the Passu Cones and the drive up to the China border at Khunjerab, with nights on the way through Besham or Naran.",
    highlights: [
      { title: "Attabad Lake", text: "Bright blue water beside the highway, with boats on the shore." },
      { title: "Passu Cones", text: "A row of sharp peaks at the end of a long, straight stretch of road." },
      { title: "Khunjerab Pass", text: "The Pakistan and China border gate at 4,693 metres." },
    ],
  },
  {
    slug: "skardu",
    name: "Skardu",
    region: "Skardu",
    tagline: "Shangrila, Manthoka and the Deosai plains",
    image: photo("1280px-Shangrila_resort_skardu"),
    imageAlt: "Shangrila Resort reflected in its lake near Skardu",
    imageClass: "object-[82%_50%]",
    photos: [
      {
        src: photo("migration-at-deosai-national-park-nadeem-khawar"),
        alt: "Horses and herders beside a river on the Deosai plains",
      },
      { src: photo("skardu"), alt: "Gardens and red roofs beside the lake at Shangrila, Skardu" },
    ],
    intro:
      "Skardu is the main town of Baltistan and the base for Shangrila, Manthoka Waterfall and Deosai National Park. Choose a Skardu trip on its own or join it with Hunza on the eight-day route.",
    highlights: [
      { title: "Shangrila", text: "Red pagoda roofs over a still lake, a short drive from town." },
      { title: "Deosai plains", text: "High open grassland with wildflowers and streams in summer." },
      { title: "Manthoka Waterfall", text: "A tall waterfall on the way out of Skardu." },
    ],
  },
  {
    slug: "kashmir",
    name: "Kashmir",
    region: "Kashmir",
    tagline: "Neelum Valley, Sharda and Arang Kel",
    image: photo("Neelum_Valley,_Azad_Jammu_&_Kashmir,_Pakistan"),
    imageAlt: "Pine slopes above the river in Neelum Valley, Azad Kashmir",
    photos: [
      { src: photo("Keran-e1580725792977"), alt: "Trees along the Neelum River at Keran" },
      { src: photo("neulam"), alt: "The Neelum River running through a green gorge" },
    ],
    intro:
      "Our Kashmir tours follow the Neelum River through Azad Kashmir, stopping at Keran and Sharda before the climb to Arang Kel. A longer route carries on by road to Taobat at the top of the valley.",
    highlights: [
      { title: "Arang Kel", text: "A meadow village above Kel, about 40 minutes up on foot." },
      { title: "Sharda", text: "A riverside town with the ruins of an ancient seat of learning." },
      { title: "Keran", text: "Green riverbanks where you can sit right beside the Neelum." },
    ],
  },
  {
    slug: "fairy-meadows",
    name: "Fairy Meadows",
    region: "Fairy Meadows",
    tagline: "A meadow facing Nanga Parbat",
    image: photo("Fairy-Meadows-trek"),
    imageAlt: "Nanga Parbat in snow above the pine forest at Fairy Meadows",
    photos: [
      { src: photo("1588522856---FairyMeadows3"), alt: "Tents and a campfire under the Milky Way at Fairy Meadows" },
    ],
    intro:
      "Fairy Meadows is a grassy shelf facing Nanga Parbat, the ninth highest mountain in the world. You get there by jeep track and then on foot, which makes it our most active tour.",
    highlights: [
      { title: "Nanga Parbat", text: "An 8,126 metre peak filling the view from the meadow." },
      { title: "The jeep track", text: "A narrow mountain road up from the Karakoram Highway." },
      { title: "The walk in", text: "Around three hours on foot from Tattu village to camp." },
    ],
  },
  {
    slug: "naran",
    name: "Naran",
    region: "Naran",
    tagline: "Saif ul Malook, Lulusar and Babusar Top",
    image: photo("naran-kaghan-1"),
    imageAlt: "Naran town beside the Kunhar River at dusk",
    photos: [],
    intro:
      "Naran is the summer town of the Kaghan Valley and the easiest big-mountain trip from Lahore or Islamabad. Weekend tours cover the lakes and Babusar Top, and a shorter one visits Shogran and Siri Paye.",
    highlights: [
      { title: "Lake Saif ul Malook", text: "A bowl of snow peaks around a high lake above Naran." },
      { title: "Babusar Top", text: "The high pass between the Kaghan Valley and Chilas." },
      { title: "Siri Paye", text: "Meadows above Shogran, reached by jeep." },
    ],
  },
  {
    slug: "swat",
    name: "Swat",
    region: "Swat",
    tagline: "Kalam, Bahrain and Malam Jabba",
    image: photo("swat-mahodand"),
    imageAlt: "Painted wooden boats at Mahodand Lake in Swat",
    photos: [{ src: photo("kalam-valley-swat"), alt: "The Swat River running through Kalam" }],
    intro:
      "Swat is a green river valley that works well for families and first trips north. Our tour takes in Malam Jabba, the bazaar town of Bahrain and Kalam at the upper end of the valley.",
    highlights: [
      { title: "Kalam", text: "A river town with forest and high lakes beyond it." },
      { title: "Malam Jabba", text: "A hill resort in the mountains above the Swat Valley." },
      { title: "Bahrain", text: "Shops and cafes built right over the river." },
    ],
  },
  {
    slug: "kumrat",
    name: "Kumrat",
    region: "Kumrat",
    tagline: "River camps, forest and Jahaz Banda",
    image: photo("kumrat-valley"),
    imageAlt: "Clear river and pine forest in Kumrat Valley",
    photos: [],
    intro:
      "Kumrat is a forest valley in Upper Dir with a clear river running through it. The four-day tour goes to Kala Chashma, the Jahaz Banda meadows and Katora Lake.",
    highlights: [
      { title: "Jahaz Banda", text: "Wide meadows above the tree line." },
      { title: "Katora Lake", text: "A bowl-shaped lake reached on foot." },
      { title: "Kala Chashma", text: "A cold spring in the forest beside the river." },
    ],
  },
];

export function getDestinationBySlug(slug: string) {
  return destinations.find((destination) => destination.slug === slug);
}

/**
 * Regions a tour is built around, from its title and route only. Attraction lists also
 * name places seen from the road ("Nanga Parbat viewpoint"), which are not stops.
 */
export function getTourStops(tour: Tour): Region[] {
  return getTourRegions({ ...tour, attractions: [] });
}

export function getDestinationTours(destination: Destination) {
  return tours.filter((tour) => getTourStops(tour).includes(destination.region));
}

/** Package data keeps the flyer wording. This makes it read as plain sentences on the page. */
export function tidy(text: string) {
  return text
    .replace(/\bDay 0+(?=\d)/g, "Day ")
    .replace(/(\d)\s*–\s*(\d)/g, "$1 to $2")
    .replace(/\s+[—·]\s+/g, ", ")
    .replace(/,-|\/-/g, "")
    .replace(/!+/g, ".");
}

type Photo = { src: string; alt: string };

const shots = {
  attabad: { src: photo("huzan"), alt: "Turquoise Attabad Lake between bare cliffs in Hunza" },
  passu: { src: photo("passu-8"), alt: "A traveller with a red umbrella on the road to the Passu Cones" },
  chinaBorder: {
    src: photo("China_Border,_Pakistan_khunjrab"),
    alt: "The China border gate at Khunjerab Pass in snow",
  },
  khunjerab: {
    src: photo("Khunjerab-Pass-featured_image.jpg"),
    alt: "The empty road leading to the border gate at Khunjerab Pass",
  },
  shangrila: {
    src: photo("1280px-Shangrila_resort_skardu"),
    alt: "Shangrila Resort reflected in its lake near Skardu",
  },
  shangrilaGarden: { src: photo("skardu"), alt: "Gardens and red roofs beside the lake at Shangrila, Skardu" },
  deosaiLake: {
    src: photo("07-Days-Tour--Skardu-Deosai-National-Park-Pakistan-1606385403579"),
    alt: "Horses grazing beside a lake on the Deosai plains",
  },
  deosai: {
    src: photo("migration-at-deosai-national-park-nadeem-khawar"),
    alt: "Horses and herders beside a river on the Deosai plains",
  },
  neelum: {
    src: photo("Neelum_Valley,_Azad_Jammu_&_Kashmir,_Pakistan"),
    alt: "Pine slopes above the river in Neelum Valley, Azad Kashmir",
  },
  neelumGorge: { src: photo("neulam"), alt: "The Neelum River running through a green gorge" },
  keran: { src: photo("Keran-e1580725792977"), alt: "Trees along the Neelum River at Keran" },
  kutton: { src: photo("Kutton_Waterfall_travelpakistani"), alt: "Kutton Waterfall in Neelum Valley" },
  kashmirHills: { src: photo("kashmir"), alt: "Yellow flowers on a green hillside in Kashmir" },
  kashmirPoppies: { src: photo("kashmir-vallry"), alt: "Red poppies below snow peaks in Kashmir" },
  nangaParbat: { src: photo("Fairy-Meadows-trek"), alt: "Nanga Parbat in snow above the pine forest at Fairy Meadows" },
  fairyNight: {
    src: photo("1588522856---FairyMeadows3"),
    alt: "Tents and a campfire under the Milky Way at Fairy Meadows",
  },
  naran: { src: photo("naran-kaghan-1"), alt: "Naran town beside the Kunhar River at dusk" },
  mahodand: { src: photo("swat-mahodand"), alt: "Painted wooden boats at Mahodand Lake in Swat" },
  kalam: { src: photo("kalam-valley-swat"), alt: "The Swat River running through Kalam" },
  kumrat: { src: photo("kumrat-valley"), alt: "Clear river and pine forest in Kumrat Valley" },
  lake: { src: photo("lake"), alt: "A traveller resting on the bank of a mountain lake below snowfields" },
} satisfies Record<string, Photo>;

/** Photos of places on each route, led by the one on the tour card. There is none of Shogran yet. */
const tourPhotos: Record<string, Photo[]> = {
  "kumrat-4-days": [shots.kumrat],
  "fairy-meadows-5-days": [shots.nangaParbat, shots.fairyNight],
  "swat-bahrain-malam-kalam": [shots.mahodand, shots.kalam],
  "naran-valley-saif-malook": [shots.naran],
  "azad-kashmir-taobat": [shots.neelumGorge, shots.kutton, shots.keran],
  "hunza-skardu-deosai-8-days": [shots.deosaiLake, shots.attabad, shots.shangrila],
  "hunza-naltar-china-border-5-days-besham": [shots.passu, shots.attabad, shots.chinaBorder],
  "hunza-naltar-china-border-5-days-naran": [shots.khunjerab, shots.attabad, shots.passu],
  "kashmir-neelum-sharda-arang-kel-3-days": [shots.neelum, shots.keran, shots.kutton],
  "skardu-manthoka-deosai-basho-6-days": [shots.shangrila, shots.deosai, shots.deosaiLake],
};

export function getTourPhotos(slug: string): Photo[] {
  return tourPhotos[slug] ?? [];
}

export type GalleryPhoto = Photo & { title: string; width: number; height: number };

/** Rows of the gallery. Each row is justified by aspect ratio, so photos are never cropped. */
export const galleryRows: GalleryPhoto[][] = [
  [
    { ...shots.attabad, title: "Attabad Lake, Hunza", width: 1600, height: 1200 },
    { ...shots.passu, title: "Passu Cones", width: 900, height: 600 },
  ],
  [
    { ...shots.shangrila, title: "Shangrila, Skardu", width: 1280, height: 902 },
    { ...shots.deosai, title: "Deosai plains", width: 900, height: 600 },
    { ...shots.shangrilaGarden, title: "Shangrila gardens", width: 800, height: 500 },
  ],
  [
    { ...shots.deosaiLake, title: "Lake on Deosai", width: 1800, height: 802 },
    { ...shots.chinaBorder, title: "China border, Khunjerab", width: 1600, height: 1067 },
  ],
  [
    { ...shots.kumrat, title: "Kumrat Valley", width: 1200, height: 628 },
    { ...shots.kalam, title: "Kalam, Swat", width: 736, height: 920 },
    { ...shots.mahodand, title: "Mahodand Lake, Swat", width: 1500, height: 900 },
  ],
  [
    { ...shots.lake, title: "Mountain lake", width: 1600, height: 1200 },
    { ...shots.neelum, title: "Neelum Valley", width: 1600, height: 1067 },
  ],
  [
    { ...shots.keran, title: "Keran", width: 1024, height: 706 },
    { ...shots.kutton, title: "Kutton Waterfall", width: 1024, height: 683 },
    { ...shots.neelumGorge, title: "Neelum River", width: 1600, height: 1065 },
  ],
  [
    { ...shots.khunjerab, title: "Khunjerab Pass", width: 1600, height: 900 },
    { ...shots.nangaParbat, title: "Nanga Parbat, Fairy Meadows", width: 1024, height: 614 },
  ],
  [
    { ...shots.kashmirHills, title: "Kashmir hills", width: 855, height: 360 },
    { ...shots.fairyNight, title: "Fairy Meadows at night", width: 600, height: 350 },
    { ...shots.kashmirPoppies, title: "Kashmir poppies", width: 629, height: 360 },
  ],
];
