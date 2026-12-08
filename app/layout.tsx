import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MainShell } from "@/components/MainShell";
import { SmoothScroll } from "@/components/SmoothScroll";
import { siteContent } from "@/content/site";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  adjustFontFallback: true,
  variable: "--font-barlow-condensed",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  adjustFontFallback: true,
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
  adjustFontFallback: true,
  variable: "--font-jetbrains-mono",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";
const siteDescription = `${siteContent.edition} — ${siteContent.organiser}, ${siteContent.college}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteContent.edition,
    template: `%s | ${siteContent.edition}`,
  },
  description: siteDescription,
  openGraph: {
    type: "website",
    url: "/",
    title: siteContent.edition,
    description: siteDescription,
    siteName: siteContent.edition,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: siteContent.edition,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteContent.edition,
    description: siteDescription,
    images: ["/opengraph-image"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[var(--color-bg)] font-sans text-[var(--color-text)] antialiased">
        <SmoothScroll>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[6px] focus:bg-[var(--color-accent)] focus:px-4 focus:py-2 focus:text-[14px] focus:font-semibold focus:text-[var(--color-accent-text)]"
          >
            {siteContent.labels.skipToContent}
          </a>
          <Header />
          <MainShell>{children}</MainShell>
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
