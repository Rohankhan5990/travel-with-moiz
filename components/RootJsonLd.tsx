import { google } from "@/lib/google";
import { serializeJsonLd } from "@/lib/json-ld";
import { getSiteUrl } from "@/lib/site";
import { destinations } from "@/lib/destinations";
import { brand } from "@/lib/whatsapp";

/** Address and map link match the Google Business Profile. No self-declared star rating: Google disallows it. */
export function RootJsonLd() {
  const siteUrl = getSiteUrl();
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TravelAgency",
        "@id": `${siteUrl}/#agency`,
        name: brand.name,
        url: siteUrl,
        logo: `${siteUrl}${brand.logoSrc}`,
        image: `${siteUrl}/images/og.jpg`,
        description: "Group, family and custom tours to Hunza, Skardu, Kashmir and northern Pakistan.",
        telephone: "+923224294542",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Chauburji, Islamia Park",
          addressLocality: "Lahore",
          postalCode: "54000",
          addressRegion: "Punjab",
          addressCountry: "PK",
        },
        geo: { "@type": "GeoCoordinates", latitude: 31.5530252, longitude: 74.3054284 },
        hasMap: google.profileUrl,
        areaServed: destinations.map(({ name }) => ({ "@type": "Place", name: `${name}, Pakistan` })),
        sameAs: [brand.instagramUrl, google.profileUrl],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: brand.name,
        url: siteUrl,
        inLanguage: "en",
        publisher: { "@id": `${siteUrl}/#agency` },
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
