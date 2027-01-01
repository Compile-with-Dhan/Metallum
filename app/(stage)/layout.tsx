import type { ReactNode } from "react";
import { Header } from "@/components/Header";

export default function StageLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="relative z-10 w-full flex-1 outline-none">
        {children}
      </main>
    </>
  );
}
