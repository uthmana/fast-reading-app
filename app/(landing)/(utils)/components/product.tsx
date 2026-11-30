"use client";

import dynamic from "next/dynamic";

// Client-only: the demo runs timers, so skip SSR and show a same-size skeleton.
const ProductDemo = dynamic(() => import("./productDemo/productDemo"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="h-[430px] animate-pulse rounded-[2rem] bg-brand-primary-200/60 ring-1 ring-white/20 sm:h-[470px]"
    />
  ),
});

const callouts = [
  {
    title: "Gerçek egzersiz ekranı",
    desc: "Öğrencilerin kullandığı egzersizlerin canlı önizlemesi.",
  },
  {
    title: "Seviyeye göre hız",
    desc: "Kelime sayısı ve hız, öğrencinin seviyesine göre ayarlanır.",
  },
  {
    title: "Anında sonuç",
    desc: "Okuma testinden sonra hız ve anlama sonucu hemen görülür.",
  },
];

export default function Product() {
  return (
    <div className="w-full mx-auto my-16 px-6">
      <div className="landing-container mx-auto">
        <div className="rounded-[2.5rem] border border-white/20 p-3 sm:p-6">
          <ProductDemo theme="dark" />
        </div>

        <ul className="mt-6 grid gap-4 sm:grid-cols-3">
          {callouts.map((item, index) => (
            <li
              key={item.title}
              className="flex gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 text-white backdrop-blur-sm"
            >
              <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-brand-secondary-150 text-sm font-bold text-brand-primary-200">
                {index + 1}
              </span>
              <div>
                <p className="font-semibold">{item.title}</p>
                <p className="text-sm text-brand-tertiary-50">{item.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
