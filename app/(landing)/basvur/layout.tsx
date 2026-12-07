import type { Metadata } from "next";
import { companyInfo } from "@/app/(student)/ogrenci/(utils)/constants/constants";

// Metadata for the page.
export const metadata: Metadata = {
  title: "Hemen Başvur",
  description: `${companyInfo.name} hızlı okuma eğitimine başvurun; ekibimiz size uygun eğitim grubunu ve paketi belirlemek için sizinle iletişime geçsin.`,
  alternates: { canonical: "/basvur" },
};

export default function ApplyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
