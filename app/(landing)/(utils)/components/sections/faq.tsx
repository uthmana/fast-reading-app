import Reveal from "../reveal";
import SectionBackground from "../sectionBackground";
import SectionHeading from "../sectionHeading";
import { faqs } from "../../constants/landingContent";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: { "@type": "Answer", text: faq.a },
  })),
};

export default function FAQ() {
  return (
    <section
      id="sss"
      className="relative isolate overflow-hidden bg-brand-tertiary-10 py-24"
    >
      <SectionBackground glow="center" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="max-w-4xl mx-auto px-6">
        <SectionHeading
          eyebrow="SSS"
          title="Sık Sorulan Sorular"
          description="Aklınıza takılan sorunun cevabını burada bulamazsanız bize iletişim sayfasından ulaşabilirsiniz."
        />

        <div className="mx-auto mt-12 max-w-2xl space-y-3">
          {faqs.map((faq, index) => (
            <Reveal key={faq.q} delay={Math.min(index, 4) * 0.06}>
              <details className="faq-item">
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
