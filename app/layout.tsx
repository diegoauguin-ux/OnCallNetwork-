import type { Metadata } from "next";
import { Toaster } from "sonner";
import { Analytics as VercelAnalytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import JsonLd from "@/components/json-ld";
import Analytics from "@/components/analytics";
import PostHogProvider from "@/components/PostHogProvider";
import localFont from "next/font/local";
import "./globals.css";

const displayFont = localFont({
  src: [
    { path: "../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
const sansFont = localFont({
  src: "../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  variable: "--font-sans",
  weight: "100 900",
  display: "swap",
});

const BASE_URL = "https://www.oncallnetwork.com.au";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Hospitality Staff Agency Sydney | Casual Staff $99 | On Call Network",
    template: "%s | On Call Network",
  },
  description:
    "Sydney hospitality staff agency. Casual waitstaff, baristas, bartenders and kitchen hands for a flat $99, permanent hires for 18%. No hourly markup.",
  keywords: [
    "Sydney hospitality recruitment",
    "hospitality staff Sydney",
    "casual bartender introductions Sydney",
    "venue manager recruitment Sydney",
    "head chef recruitment Sydney",
    "hospitality agency Inner West",
    "australian cv rewrite",
    "cv writing service australia",
    "cover letter service australia",
    "hospitality jobs sydney",
    "hospitality interview tips australia",
  ],
  authors: [{ name: "Diego Pascal" }],
  creator: "On Call Network",
  publisher: "On Call Network",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "On Call Network | Sydney Hospitality Recruitment",
    description:
      "The Sydney hospitality recruiter venues actually trust. One founder, one phone number, every candidate personally interviewed. 60-day replacement guarantee on permanent hires.",
    url: BASE_URL,
    siteName: "On Call Network",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "On Call Network: Sydney hospitality recruitment",
      },
    ],
    locale: "en_AU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "On Call Network | Sydney Hospitality Recruitment",
    description:
      "Pre-screened Sydney hospitality staff. $99 casual intros. 18% permanent placements with a 60-day replacement guarantee.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/ocn-icon.png", sizes: "any" },
    ],
    shortcut: "/ocn-icon.png",
    apple: "/ocn-icon.png",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
  category: "business",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-AU" className={`${displayFont.variable} ${sansFont.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <style dangerouslySetInnerHTML={{ __html: `[data-hydration-error] { display: none !important; }` }} />
        <JsonLd />
        {children}
        <Toaster position="top-center" richColors closeButton />
        <Analytics />
        <PostHogProvider />
        <VercelAnalytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
