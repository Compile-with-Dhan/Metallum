import type { ReactNode } from "react";
import { Header } from "@/components/Header";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-20 mx-auto w-full max-w-[1100px] flex-1 px-4 pb-10 pt-20 outline-none md:pb-16 md:pt-24"
      >
        {children}
      </main>
    </>
  );
}
