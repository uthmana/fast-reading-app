"use client";

import { MdInfoOutline, MdPlayCircleOutline } from "react-icons/md";

interface ControlPanelGuideData {
  description?: string;
  howToPlay?: string;
}

interface ControlPanelGuideProps {
  data?: ControlPanelGuideData;
  intoTest?: string | undefined;
}

const DEFAULT_GUIDE: Required<ControlPanelGuideData> = {
  description:
    "Metin Seçin: Açılır menüden okumak veya üzerinde çalışmak istediğiniz metni seçin.",
  howToPlay:
    "<p>Alttaki araçlardan hız, egzersiz tipi ve simgeyi seçip butonuna basarak uygulamayı başlatın. Bilgisayarı tam karşınıza alarak, başınızı hareket ettirmeden sadece gözleriniz ile ekrandaki simgeyi süre bitene kadar takip edin.</p>",
};

const introTestDefault = {
  title: "Seviye Belirleme Testi",
  description:
    "Bu test ile mevcut okuma anlama seviyeniz belirlenecektir. Test sonucunuza göre size uygun okuma anlama egzersizleri sunulacaktır. Üç farklı okuma anlama testi yapmanızı gerekiyor. Her testte 10'ar soru sorulacaktır. Test sonunda doğru cevap sayınıza göre seviyeniz belirlenecektir.",
};

/** Exercise intro shown on the board before the student presses Başla. */
export default function ControlPanelGuide({
  data,
  intoTest,
}: ControlPanelGuideProps) {
  const description = intoTest
    ? introTestDefault.description
    : (data?.description ?? DEFAULT_GUIDE.description);
  const howToPlay = data?.howToPlay ?? DEFAULT_GUIDE.howToPlay;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <section className="flex gap-3">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-tertiary-50 text-brand-primary-100"
        >
          <MdInfoOutline className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h3 className="font-oswald text-lg font-semibold text-brand-primary-200">
            {intoTest ? `${introTestDefault.title} ${intoTest}` : "Açıklama"}
          </h3>
          <p className="text-gray-700">{description}</p>
        </div>
      </section>

      <section className="flex gap-3">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-secondary-50 text-brand-secondary-200"
        >
          <MdPlayCircleOutline className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h3 className="font-oswald text-lg font-semibold text-brand-primary-200">
            Nasıl Kullanılır
          </h3>
          <div
            className="text-gray-700 [&_li]:mb-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p:last-child]:mb-0 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5"
            dangerouslySetInnerHTML={{ __html: howToPlay }}
          />
        </div>
      </section>
    </div>
  );
}
