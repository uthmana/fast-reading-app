import type { MetadataRoute } from "next";
import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import { mockData as blogPosts } from "@/app/(landing)/blog/mockData";

/** Public landing pages. Keep in sync when adding a page under app/(landing). */
const staticPaths: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/basvur", priority: 0.9 },
  { path: "/bayilik", priority: 0.6 },
  { path: "/blog", priority: 0.6 },
  { path: "/kurumsal/hakkimizda", priority: 0.5 },
  { path: "/kurumsal/iletisim", priority: 0.5 },
  { path: "/kurumsal/gizlilik-politikasi", priority: 0.3 },
  { path: "/kurumsal/kvkk-aydinlatma-metni", priority: 0.3 },
  { path: "/kurumsal/kullanim-sartlari", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = companyInfo.website;
  return [
    ...staticPaths.map(({ path, priority }) => ({
      url: `${base}${path === "/" ? "" : path}`,
      priority,
    })),
    ...Object.keys(blogPosts).map((slug) => ({
      url: `${base}/blog/${slug}`,
      priority: 0.5,
    })),
  ];
}
