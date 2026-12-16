import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { site, isPlaceholderOrigin } from "@/config/site";
import { cn } from "@/lib/utils";
import "@/lib/env/server";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.name,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    url: site.url,
    siteName: site.name,
    title: site.name,
    description: site.description,
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    site: site.twitterHandle,
    title: site.name,
    description: site.description,
  },
  robots: isPlaceholderOrigin
    ? { index: false, follow: false }
    : { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={site.locale} className={cn(inter.variable, fraunces.variable)}>
      <body>{children}</body>
    </html>
  );
}
