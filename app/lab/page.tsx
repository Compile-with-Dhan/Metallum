import type { Metadata } from "next";
import { LabView } from "@/components/scene/LabView";

export const metadata: Metadata = {
  title: "Particle Lab",
  robots: { index: false, follow: false },
};

export default function LabPage() {
  return <LabView />;
}
