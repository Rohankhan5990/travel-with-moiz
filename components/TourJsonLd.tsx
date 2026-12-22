import { getTourCardImage } from "@/lib/tour-card-images";
import type { Tour } from "@/lib/tour-types";
import { serializeJsonLd } from "@/lib/json-ld";
import { getSiteUrl } from "@/lib/site";

type Props = { tour: Tour; slug: string };

export function TourJsonLd({ tour, slug }: Props) {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/tours/${slug}`;
  const numericPrice = Number(tour.pricePerHead.replace(/[^\d]/g, "")) || undefined;
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Tours", item: `${siteUrl}/tours` },
      { "@type": "ListItem", position: 3, name: tour.title, item: url },
    ],
  };
  const data = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: tour.title,
    description: tour.summary,
    url,
    image: `${siteUrl}${encodeURI(getTourCardImage(tour))}`,
    provider: {
      "@type": "TravelAgency",
      "@id": `${siteUrl}/#agency`,
      name: "Travel With Moiz",
      url: siteUrl,
    },
    touristType: ["Adventure", "Sightseeing"],
    itinerary: {
      "@type": "ItemList",
      numberOfItems: tour.itinerary.length,
      itemListElement: tour.itinerary.map((day, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${day.day}: ${day.title}`,
        description: day.details,
      })),
    },
    offers: {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      priceCurrency: "PKR",
      ...(numericPrice ? { price: numericPrice } : {}),
      description: `${tour.pricePerHead} · Couple ${tour.couplePrice}`,
      url,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }}
      />
    </>
  );
}
