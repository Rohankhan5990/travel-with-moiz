import { preferWebp } from "@/lib/optimized-image";

const place = (name: string) => `/images/pakistan-places-images/${name}.webp`;

/** Clean destination photos for cards. The flyers stay on the detail page. */
export const tourCardImageBySlug: Record<string, string> = {
  // No photo of Shogran yet: this is cropped from the lettering-free corner of its card artwork.
  "shogran-siri-paye-khanpur": place("shogran-river"),
  "kumrat-4-days": place("kumrat-valley"),
  "fairy-meadows-5-days": place("Fairy-Meadows-trek"),
  "swat-bahrain-malam-kalam": place("swat-mahodand"),
  "naran-valley-saif-malook": place("naran-kaghan-1"),
  "azad-kashmir-taobat": place("neulam"),
  "hunza-skardu-deosai-8-days": place("07-Days-Tour--Skardu-Deosai-National-Park-Pakistan-1606385403579"),
  "hunza-naltar-china-border-5-days-besham": place("passu-8"),
  "hunza-naltar-china-border-5-days-naran": place("Khunjerab-Pass-featured_image.jpg"),
  "kashmir-neelum-sharda-arang-kel-3-days": place("Neelum_Valley,_Azad_Jammu_&_Kashmir,_Pakistan"),
  "skardu-manthoka-deosai-basho-6-days": place("1280px-Shangrila_resort_skardu"),
};

/** Short names for cards, where the day count already has its own line. */
const tourCardTitleBySlug: Record<string, string> = {
  "shogran-siri-paye-khanpur": "Shogran, Siri Paye and Khanpur",
  "kumrat-4-days": "Kumrat and Jahaz Banda",
  "fairy-meadows-5-days": "Fairy Meadows and Nanga Parbat",
  "swat-bahrain-malam-kalam": "Swat, Malam Jabba and Kalam",
  "naran-valley-saif-malook": "Naran, Babusar and Saif ul Malook",
  "azad-kashmir-taobat": "Kashmir to Taobat by road",
  "hunza-skardu-deosai-8-days": "Hunza, Skardu and Deosai",
  "hunza-naltar-china-border-5-days-besham": "Hunza and the China border via Besham",
  "hunza-naltar-china-border-5-days-naran": "Hunza and the China border via Naran",
  "kashmir-neelum-sharda-arang-kel-3-days": "Neelum Valley, Sharda and Arang Kel",
  "skardu-manthoka-deosai-basho-6-days": "Skardu, Manthoka and Deosai",
};

export function getTourCardImage(tour: { slug: string; heroImage: string }) {
  return tourCardImageBySlug[tour.slug] ?? preferWebp(tour.heroImage);
}

export function getTourCardTitle(tour: { slug: string; title: string }) {
  return tourCardTitleBySlug[tour.slug] ?? tour.title;
}
