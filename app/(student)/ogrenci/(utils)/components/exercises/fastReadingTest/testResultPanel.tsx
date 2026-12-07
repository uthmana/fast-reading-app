import Link from "next/link";
import { ReactNode } from "react";
import {
  MdCheckCircle,
  MdClose,
  MdEmojiEvents,
  MdErrorOutline,
  MdFactCheck,
  MdPlayCircle,
  MdSave,
  MdSpeed,
} from "react-icons/md";
import Widget from "@/app/(student)/ogrenci/(utils)/components/widget/widget";
import {
  PillLink,
  percentColor,
} from "@/app/(student)/ogrenci/(utils)/components/testResults/resultParts";

/*
 * Panels shown on the board at the end of a reading test: the score to
 * confirm before saving, the saved result, and the end of the intro test.
 */

export type TestScore = { wpm: number; correct: number };

const RESULT_LINKS = {
  FASTREADING: "/ogrenci/okuma-anlama-testleri/hizli-okuma-testi-gelisim",
  UNDERSTANDING: "/ogrenci/okuma-anlama-testleri/anlama-testi-gelisim",
} as const;

function Panel({
  icon,
  title,
  text,
  children,
}: {
  icon: ReactNode;
  title: string;
  text?: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-xl rounded-xl border border-brand-tertiary-100 bg-white p-5 text-center font-sans shadow-sm sm:p-6">
      <span
        aria-hidden="true"
        className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-tertiary-50 text-brand-primary-100"
      >
        {icon}
      </span>
      <h2 className="font-oswald text-xl font-normal text-brand-primary-200">
        {title}
      </h2>
      {text ? (
        <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-gray-600">
          {text}
        </p>
      ) : null}
      <div className="mt-5">{children}</div>
    </div>
  );
}

function ScoreTiles({
  score,
  isUnderstanding,
}: {
  /** `correct` is null before saving: the server scores the answers. */
  score: { wpm: number; correct: number | null };
  isUnderstanding: boolean;
}) {
  return (
    <div className="grid gap-3 text-left sm:grid-cols-2">
      <Widget
        icon={<MdSpeed className="h-6 w-6" aria-hidden="true" />}
        description="Okuma hızı"
        title={`${score.wpm} kelime/dk`}
        className={isUnderstanding ? "" : "sm:col-span-2"}
      />
      {isUnderstanding ? (
        <Widget
          icon={
            <MdFactCheck
              className="h-6 w-6"
              style={
                score.correct === null
                  ? undefined
                  : { color: percentColor(score.correct) }
              }
              aria-hidden="true"
            />
          }
          description="Anlama oranı"
          title={
            score.correct === null
              ? "Kaydedince hesaplanır"
              : `%${score.correct}`
          }
        />
      ) : null}
    </div>
  );
}

const primaryBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-secondary-300 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-secondary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2";
const secondaryBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-lg border border-brand-tertiary-100 bg-white px-5 py-2.5 text-sm font-semibold text-brand-primary-100 transition hover:bg-brand-tertiary-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2";

/** Score to confirm before it is saved. */
export function TestConfirm({
  score,
  isUnderstanding,
  isSaving = false,
  onSave,
  onCancel,
}: {
  score: { wpm: number; correct: number | null };
  isUnderstanding: boolean;
  isSaving?: boolean;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <Panel
      icon={<MdSave className="h-6 w-6" />}
      title="Sonucunuz kaydedilsin mi?"
      text="Kaydederseniz sonucunuz gelişim grafiklerinize eklenir."
    >
      <ScoreTiles score={score} isUnderstanding={isUnderstanding} />
      <div className="mt-5 flex flex-col-reverse justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className={`${secondaryBtn} disabled:opacity-60`}
        >
          Vazgeç
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          aria-busy={isSaving || undefined}
          className={`${primaryBtn} disabled:opacity-60`}
        >
          <MdCheckCircle className="h-5 w-5" aria-hidden="true" />
          {isSaving ? "Kaydediliyor…" : "Kaydet"}
        </button>
      </div>
    </Panel>
  );
}

/** Saved result, with a link to the matching progress page. */
export function TestResult({
  score,
  isUnderstanding,
  onClose,
}: {
  score: TestScore;
  isUnderstanding: boolean;
  onClose: () => void;
}) {
  return (
    <Panel
      icon={<MdCheckCircle className="h-6 w-6" />}
      title="Sonucunuz kaydedildi"
    >
      <ScoreTiles score={score} isUnderstanding={isUnderstanding} />
      <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <PillLink
          href={
            isUnderstanding
              ? RESULT_LINKS.UNDERSTANDING
              : RESULT_LINKS.FASTREADING
          }
          text="Gelişimi gör"
        />
        <button type="button" onClick={onClose} className={secondaryBtn}>
          <MdClose className="h-5 w-5" aria-hidden="true" />
          Kapat
        </button>
      </div>
    </Panel>
  );
}

/** A test that can't be scored (no article, no questions, stopped too early). */
export function TestNotice({
  title,
  text,
  onClose,
}: {
  title: string;
  text: string;
  onClose: () => void;
}) {
  return (
    <div role="alert" className="w-full">
      <Panel
        icon={<MdErrorOutline className="h-6 w-6" />}
        title={title}
        text={text}
      >
        <button type="button" onClick={onClose} className={primaryBtn}>
          <MdClose className="h-5 w-5" aria-hidden="true" />
          Kapat
        </button>
      </Panel>
    </div>
  );
}

/** End of the three-part intro (seviye belirleme) test. */
export function IntroTestComplete() {
  return (
    <Panel
      icon={<MdEmojiEvents className="h-6 w-6" />}
      title="Tebrikler!"
      text="Seviye belirleme testini tamamladınız. Artık derslerinize başlayabilirsiniz."
    >
      <Link href="/ogrenci/dersler" className={primaryBtn}>
        <MdPlayCircle className="h-5 w-5" aria-hidden="true" />
        Derslere başla
      </Link>
    </Panel>
  );
}
