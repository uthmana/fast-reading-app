import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { mockData } from "../mockData";

interface Props {
  params: { slug: string };
}

type Post = (typeof mockData)[keyof typeof mockData];

const getPost = (slug: string): Post | undefined =>
  mockData[slug as keyof typeof mockData];

/** First paragraph, cut to a meta-description length. */
const summary = (post: Post) => {
  const text = post.content?.[0]?.block ?? "";
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text;
};

export function generateStaticParams() {
  return Object.keys(mockData).map((slug) => ({ slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const post = getPost(params.slug);
  if (!post) return {};
  return {
    title: post.title,
    description: summary(post),
    alternates: { canonical: `/blog/${params.slug}` },
    openGraph: { type: "article", title: post.title, description: summary(post) },
  };
}

export default function BlogDetailPage({ params }: Props) {
  const data = getPost(params.slug);
  if (!data) notFound();

  return (
    <article className="bg-brand-tertiary-10 py-10 md:py-16 min-h-[60vh] text-black">
      <div className="max-w-3xl px-5 mx-auto space-y-10 mb-10">
        <h1 className="text-center text-3xl font-bold">{data.title}</h1>
        {data.content?.map((item, index) => (
          <p key={index}>{item.block}</p>
        ))}
      </div>
    </article>
  );
}
