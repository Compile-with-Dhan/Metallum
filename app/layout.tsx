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

function resolveMetadataBase(rawUrl: string | undefined): URL {
  const fallback = new URL("http://localhost:3000");
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    return fallback;
  }

  const candidate =
    trimmed.startsWith("http://") || trimmed.startsWith("https://")
      ? trimmed
      : `https://${trimmed}`;

  try {
    return new URL(candidate);
  } catch {
    return fallback;
  }
}

const siteDescription = `${siteContent.edition} — ${siteContent.organiser}, ${siteContent.college}`;

const THEME_INIT_SCRIPT =
  "(function(){try{if(window.localStorage.getItem('metallum_theme')==='light'){document.documentElement.dataset.theme='light';}}catch(e){}})();";

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(process.env.NEXT_PUBLIC_SITE_URL),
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
      suppressHydrationWarning
      className={`${barlowCondensed.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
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
