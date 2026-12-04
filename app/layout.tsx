import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { siteContent } from "@/content/site";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteContent.eventName,
    template: `%s | ${siteContent.eventName}`,
  },
  description: `${siteContent.eventName} — ${siteContent.college}`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-[var(--color-bg)] font-sans text-[var(--color-text)] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[6px] focus:bg-[var(--color-accent)] focus:px-4 focus:py-2 focus:text-[14px] focus:font-semibold focus:text-[var(--color-accent-text)]"
        >
          {siteContent.labels.skipToContent}
        </a>
        <Header />
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-10 outline-none md:py-16"
        >
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
