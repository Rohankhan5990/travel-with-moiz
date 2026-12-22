import type { Metadata, Viewport } from "next";
import { Figtree, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { DeferredChatbotWidget } from "@/components/DeferredChatbotWidget";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { SmoothScroll } from "@/components/SmoothScroll";
import { RootJsonLd } from "@/components/RootJsonLd";
import { getSiteUrl } from "@/lib/site";
import { brand } from "@/lib/whatsapp";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

/** Headlines only: tall condensed capitals, like an expedition poster. */
const poster = Sofia_Sans_Extra_Condensed({
  variable: "--font-poster",
  subsets: ["latin"],
  weight: "900",
  display: "swap",
});

const siteUrl = getSiteUrl();

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Hunza, Skardu & Kashmir Tours from Lahore | Travel With Moiz",
    template: "%s | Travel With Moiz",
  },
  description:
    "Group, family and custom tours to Hunza, Skardu, Kashmir, Naran and Swat from Lahore and Islamabad. See prices, day-by-day plans and book on WhatsApp.",
  applicationName: "Travel With Moiz",
  authors: [{ name: "Travel With Moiz", url: siteUrl }],
  creator: "Travel With Moiz",
  openGraph: {
    title: "Hunza, Skardu & Kashmir Tours | Travel With Moiz",
    description:
      "Group, family and custom tours to Hunza, Skardu and Kashmir from Lahore and Islamabad.",
    url: siteUrl,
    siteName: "Travel With Moiz",
    locale: "en_PK",
    type: "website",
    images: [
      {
        url: "/images/og.jpg",
        width: 1200,
        height: 630,
        alt: "3D model of the road from Lahore to Khunjerab, with Attabad Lake and the Karakoram peaks",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Travel With Moiz | Hunza, Skardu & Kashmir Tours",
    description:
      "Group, family and custom tours to Hunza, Skardu and Kashmir from Lahore and Islamabad.",
    images: ["/images/og.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: brand.logoUiSrc,
    apple: brand.logoSrc,
  },
  ...(googleVerification
    ? {
        verification: {
          google: googleVerification,
        },
      }
    : {}),
};

export const viewport: Viewport = {
  themeColor: "#dff1fa",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${poster.variable} antialiased`}
    >
      <body className="flex min-h-svh flex-col bg-white font-sans text-ink">
        <RootJsonLd />
        <a
          href="#content"
          className="btn btn-ink fixed left-4 top-4 z-[90] -translate-y-24 focus:translate-y-0"
        >
          Skip to content
        </a>
        <SmoothScroll />
        <Navbar />
        <main id="content" className="w-full min-w-0 flex-1">{children}</main>
        <Footer />
        <FloatingWhatsApp />
        <DeferredChatbotWidget />
      </body>
    </html>
  );
}
