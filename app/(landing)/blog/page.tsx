import type { Metadata } from "next";
import Link from "next/link";
import { companyInfo } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import { mockData } from "./mockData";

export const metadata: Metadata = {
  title: "Blog",
  description: `Hızlı okuma, anlayarak okuma ve ${companyInfo.name} eğitim yöntemi hakkında yazılar.`,
  alternates: { canonical: "/blog" },
};

export default function BlogHomePage() {
  const posts = Object.entries(mockData);

  return (
    <section className="bg-brand-tertiary-10 py-10 md:py-16 min-h-[60vh] text-black">
      <div className="max-w-3xl px-5 mx-auto">
        <h1 className="text-center text-3xl font-bold">Blog</h1>
        <ul className="mt-10 space-y-4">
          {posts.map(([slug, post]) => (
            <li key={slug}>
              <Link
                href={`/blog/${slug}`}
                className="premium-card block p-5 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-primary-50"
              >
                <h2 className="text-lg font-semibold text-brand-primary-150">
                  {post.title}
                </h2>
                <p className="mt-1 line-clamp-2 text-gray-700">
                  {post.content?.[0]?.block}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
