"use client";

import { useRouter } from "next/navigation";
import Icon from "../../icons/Icon";

interface Props {
  order: number;
  maxOrder: number;
}

const navBtn =
  "flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white/10";

export default function LessonNavClient({ order, maxOrder }: Props) {
  const router = useRouter();

  const prev = order - 1;
  const next = order + 1;

  return (
    <nav
      aria-label="Ders gezinme"
      className="ml-auto flex items-center gap-2 whitespace-nowrap"
    >
      <button
        type="button"
        aria-label="Önceki Ders"
        className={navBtn}
        disabled={(order || 1) <= 1}
        onClick={() => router.push(`/ogrenci/dersler/${Math.max(prev, 1)}`)}
      >
        <Icon name="chevron-left" aria-hidden="true" className="h-5 w-5" />
      </button>
      <span className="min-w-[3.5rem] text-center text-sm font-semibold tabular-nums">
        {order || 1} / {maxOrder}
      </span>
      <button
        type="button"
        aria-label="Sonraki Ders"
        className={navBtn}
        disabled={next > maxOrder}
        onClick={() => {
          if (next <= maxOrder) {
            router.push(`/ogrenci/dersler/${next}`);
          }
        }}
      >
        <Icon name="chevron-right" aria-hidden="true" className="h-5 w-5" />
      </button>
    </nav>
  );
}
