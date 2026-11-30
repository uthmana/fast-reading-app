import Image from "next/image";
import Reveal from "../reveal";
import SectionBackground from "../sectionBackground";
import SectionHeading from "../sectionHeading";
import { teachers } from "../../constants/landingContent";

export default function Teachers() {
  if (teachers.length === 0) return null;

  return (
    <section
      id="egitmenlerimiz"
      className="relative isolate overflow-hidden bg-brand-tertiary-10 py-24"
    >
      <SectionBackground glow="right" />
      <div className="landing-container px-6">
        <SectionHeading
          eyebrow="Ekibimiz"
          title="Eğitmenlerimiz"
          description="Alanında deneyimli eğitmenlerimiz öğrencilerin derslerini ve sonuçlarını takip eder, gelişimlerini adım adım destekler."
        />

        <ul className="mt-14 flex flex-wrap justify-center gap-6">
          {teachers.map((teacher, index) => (
            <li key={teacher.name} className="w-full sm:w-[300px]">
              <Reveal delay={index * 0.08} className="h-full">
                <article className="premium-card group flex h-full flex-col overflow-hidden">
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    <Image
                      src={teacher.image}
                      alt={teacher.name}
                      fill
                      sizes="(min-width: 640px) 300px, 100vw"
                      className="object-cover object-top transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-lg font-bold text-brand-primary-150">
                      {teacher.name}
                    </h3>
                    <p className="text-sm font-medium text-brand-primary-50">
                      {teacher.title}
                      {teacher.city ? ` · ${teacher.city}` : ""}
                    </p>
                    {teacher.bio ? (
                      <p className="mt-3 text-sm text-gray-700">{teacher.bio}</p>
                    ) : null}
                    {teacher.credentials && teacher.credentials.length > 0 ? (
                      <ul className="mt-3 space-y-1 text-sm text-gray-700">
                        {teacher.credentials.map((c) => (
                          <li key={c} className="flex gap-2">
                            <span aria-hidden="true" className="text-brand-secondary-300">•</span>
                            {c}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
