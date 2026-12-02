"use client";

import { useId, useState } from "react";
import FieldShell, {
  describedBy,
} from "../../(utils)/components/formBuilder/formInputs/fieldShell";
import { controlClass } from "../../(utils)/components/formBuilder/formInputs/styles";
import { OptionId, TestQuestion } from "./types";

export const buttonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

type Props = {
  question: TestQuestion;
  /** 1-based number shown in the header. */
  number: number;
  isNew: boolean;
  onSave: (question: TestQuestion) => void;
  onCancel: () => void;
};

/** Inline editor for one question: text, 4 options and the correct one. */
export default function QuestionForm({
  question,
  number,
  isNew,
  onSave,
  onCancel,
}: Props) {
  const uid = useId();
  const [text, setText] = useState(question.question);
  const [options, setOptions] = useState(question.options);
  const [answer, setAnswer] = useState<OptionId | "">(question.answer);
  const [submitted, setSubmitted] = useState(false);

  const questionError =
    submitted && !text.trim() ? "Soru metnini girin." : undefined;
  const optionMissing = (id: OptionId) =>
    submitted && !options.find((o) => o.id === id)?.text.trim();
  const answerError =
    submitted && !answer ? "Doğru cevabı işaretleyin." : undefined;

  const isValid =
    !!text.trim() && !!answer && options.every((o) => o.text.trim());

  const setOption = (id: OptionId, value: string) =>
    setOptions((prev) =>
      prev.map((o) => (o.id === id ? { ...o, text: value } : o)),
    );

  // A group, not a <form>: Enter in an input saves this question only (see
  // onKeyDown below), never the whole test.
  const handleSave = () => {
    setSubmitted(true);
    if (!isValid) return;
    onSave({
      ...question,
      question: text.trim(),
      answer,
      options: options.map((o) => ({ ...o, text: o.text.trim() })),
    });
  };

  const questionKey = `${uid}-question`;
  const answerKey = `${uid}-answer`;

  return (
    <div
      role="group"
      aria-label={isNew ? "Yeni soru" : `${number}. soruyu düzenle`}
      className="flex flex-col gap-4 rounded-lg border border-brand-primary-50 bg-brand-tertiary-10 p-4"
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") {
          e.preventDefault();
          handleSave();
        }
      }}
    >
      <p className="text-sm font-semibold text-brand-primary-200">
        {isNew ? "Yeni soru" : `${number}. soruyu düzenle`}
      </p>

      <FieldShell
        inputKey={questionKey}
        label="Soru"
        required
        filled={!!text.trim()}
        error={questionError}
      >
        <textarea
          id={questionKey}
          rows={2}
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Metinde anlatılan ağacın özelliği nedir?"
          className={`${controlClass(!!questionError)} resize-y py-2`}
          aria-invalid={!!questionError || undefined}
          aria-describedby={describedBy(questionKey, !!questionError)}
        />
      </FieldShell>

      <fieldset className="min-w-0">
        <legend className="mb-1.5 flex items-center gap-1 text-sm font-medium text-brand-primary-200">
          Seçenekler
          <span className="font-normal text-gray-500">
            (doğru cevabı soldan işaretleyin)
          </span>
        </legend>
        <ul className="flex flex-col gap-2">
          {options.map((option) => {
            const inputKey = `${uid}-option-${option.id}`;
            const missing = optionMissing(option.id);
            const checked = answer === option.id;
            return (
              <li key={option.id} className="flex items-center gap-2">
                <label
                  className={`flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-semibold uppercase transition focus-within:ring-2 focus-within:ring-brand-primary-50 ${
                    checked
                      ? "border-green-500 bg-green-50 text-green-700"
                      : "border-brand-tertiary-100 bg-white text-brand-primary-100 hover:bg-brand-tertiary-50"
                  }`}
                >
                  <input
                    type="radio"
                    name={answerKey}
                    value={option.id}
                    checked={checked}
                    onChange={() => setAnswer(option.id)}
                    className="h-4 w-4 accent-green-600"
                    aria-label={`${option.id.toUpperCase()} seçeneği doğru cevap`}
                  />
                  {option.id}
                </label>
                <input
                  id={inputKey}
                  type="text"
                  autoComplete="off"
                  value={option.text}
                  onChange={(e) => setOption(option.id, e.target.value)}
                  placeholder={`${option.id.toUpperCase()} seçeneği`}
                  className={`${controlClass(missing)} h-10`}
                  aria-label={`${option.id.toUpperCase()} seçeneği`}
                  aria-invalid={missing || undefined}
                />
              </li>
            );
          })}
        </ul>
        {submitted && options.some((o) => !o.text.trim()) ? (
          <p className="mt-1 text-xs text-red-600">Dört seçeneği de doldurun.</p>
        ) : null}
        {answerError ? (
          <p className="mt-1 text-xs text-red-600">{answerError}</p>
        ) : null}
      </fieldset>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className={`${buttonClass} border border-brand-tertiary-100 bg-white text-brand-primary-200 hover:bg-brand-tertiary-10`}
        >
          Vazgeç
        </button>
        <button
          type="button"
          onClick={handleSave}
          className={`${buttonClass} bg-brand-primary-100 text-white hover:bg-brand-primary-150`}
        >
          {isNew ? "Soruyu ekle" : "Soruyu güncelle"}
        </button>
      </div>
    </div>
  );
}
