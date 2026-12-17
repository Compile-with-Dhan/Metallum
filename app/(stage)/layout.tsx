import type { ReactNode } from "react";

export default function StageLayout({ children }: { children: ReactNode }) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="relative z-20 w-full flex-1 outline-none"
    >
      {children}
    </main>
  );
}
