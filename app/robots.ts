import type { MetadataRoute } from "next";
import { companyInfo } from "@/app/(student)/ogrenci/(utils)/constants/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Logged-in portals and APIs have nothing for search engines.
      disallow: ["/admin", "/ogrenci", "/api", "/sertifika"],
    },
    sitemap: `${companyInfo.website}/sitemap.xml`,
  };
}
