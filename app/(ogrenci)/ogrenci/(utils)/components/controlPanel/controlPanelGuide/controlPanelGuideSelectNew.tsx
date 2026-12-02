import React from "react";
import { MdArrowDownward, MdCheckCircle } from "react-icons/md";

/** Shown on the board when a lesson article is finished but time remains. */
export default function ControlPanelGuideSelectNew() {
  return (
    <div className="mx-auto mt-10 flex max-w-md flex-col items-center gap-3 text-center sm:mt-20">
      <span
        aria-hidden="true"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"
      >
        <MdCheckCircle className="h-8 w-8" />
      </span>
      <h3 className="font-oswald text-2xl font-semibold text-brand-primary-200">
        Makale tamamlandı
      </h3>
      <p className="text-gray-600">
        Eğitiminiz henüz bitmedi. Aşağıdaki ayarlardan yeni bir makale seçerek
        devam edin.
      </p>
      <MdArrowDownward
        aria-hidden="true"
        className="h-6 w-6 animate-bounce text-brand-secondary-300"
      />
    </div>
  );
}
