import type { ReactNode } from "react";
import { Header } from "@/components/Header";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 mx-auto w-full max-w-[1220px] flex-1 px-4 pb-16 pt-24 outline-none sm:px-6 md:pb-24 md:pt-28"
      >
        {children}
      </main>
    </>
  );
}
