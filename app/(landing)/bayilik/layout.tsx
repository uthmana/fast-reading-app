import type { Metadata } from "next";
import { companyInfo } from "@/app/(student)/ogrenci/(utils)/constants/constants";

// Metadata for the page.
export const metadata: Metadata = {
  title: "Bayilik",
  description: `${companyInfo.name} hızlı okuma platformu bayilik başvurusu: bölgenizde ${companyInfo.name} eğitimlerini sunun.`,
  alternates: { canonical: "/bayilik" },
};

export default function FranchiseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
