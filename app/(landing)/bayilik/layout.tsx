import type { Metadata } from "next";
import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";

// The page is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "Bayilik",
  description: `${companyInfo.name} hızlı okuma platformu bayilik başvurusu: bölgenizde ${companyInfo.name} eğitimlerini sunun.`,
  alternates: { canonical: "/bayilik" },
};

export default function FranchiseLayout({ children }: { children: React.ReactNode }) {
  return children;
}
