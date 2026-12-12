"use client";

import { useEffect, useRef, useState } from "react";
import {
  MdCheckCircle,
  MdChevronLeft,
  MdChevronRight,
} from "react-icons/md";

type Option = {
  id: string;
  text: string;
};

type Question = {
  id: string;
  question: string;
  options: Option[];
  correctId?: string; // optional
};

type QuizProps = {
  questions: Question[];
  onFinish?: (answers: { [questionId: string]: string }) => void;
};

export default function Quiz({ questions, onFinish }: QuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [isFinished, setIsFinished] = useState(false);
  const fieldsetRef = useRef<HTMLFieldSetElement>(null);
  // Set by Önceki: on question 1 that button is gone, so focus would drop to
  // the page. Move it to the answer being corrected instead.
  const focusAnswers = useRef(false);

  useEffect(() => {
    if (!focusAnswers.current) return;
    focusAnswers.current = false;
    fieldsetRef.current
      ?.querySelector<HTMLInputElement>("input:checked, input")
      ?.focus();
  }, [currentIndex]);

  const currentQuestion = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;
  const progress = Math.round(((currentIndex + 1) / questions.length) * 100);

  const handleNext = () => {
    if (!selectedOption) return;

    const updatedAnswers: { [key: string]: string } = {
      ...answers,
      [currentIndex]: selectedOption,
    };

    setAnswers(updatedAnswers);

    if (!isLast) {
      setCurrentIndex(currentIndex + 1);
      // Keep the answer if the student came back to an earlier question.
      setSelectedOption(updatedAnswers[currentIndex + 1] ?? null);
    } else {
      setIsFinished(true);
      onFinish?.(updatedAnswers);
    }
  };

  // Back to the previous question to change its answer; the current choice
  // is kept for when the student comes forward again.
  const handleBack = () => {
    if (currentIndex === 0) return;
    if (selectedOption) {
      setAnswers({ ...answers, [currentIndex]: selectedOption });
    }
    focusAnswers.current = true;
    setCurrentIndex(currentIndex - 1);
    setSelectedOption(answers[currentIndex - 1] ?? null);
  };

  if (isFinished || !currentQuestion) {
    return null;
  }

  const groupName = `question-${currentIndex}`;

  return (
    <div className="mx-auto w-full max-w-3xl rounded-xl border border-brand-tertiary-100 bg-white p-5 font-sans shadow-sm sm:p-6">
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between gap-4 text-sm">
          <h2 className="font-oswald text-lg font-normal text-brand-primary-200">
            Soru {currentIndex + 1} / {questions.length}
          </h2>
          <span className="font-semibold text-brand-primary-100">
            %{progress}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Test ilerlemesi"
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={currentIndex + 1}
          className="h-2 overflow-hidden rounded-full bg-brand-tertiary-50"
        >
          <div
            className="h-full rounded-full bg-brand-primary-100 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <fieldset ref={fieldsetRef}>
        <legend className="mb-4 text-base font-semibold leading-relaxed text-brand-primary-200 sm:text-lg">
          {currentQuestion.question}
        </legend>

        <div className="space-y-2.5">
          {currentQuestion.options.map((option) => {
            const checked = selectedOption === option.id;
            return (
              <label
                key={option.id}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm leading-snug transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-primary-50 has-[:focus-visible]:ring-offset-2 sm:text-base ${
                  checked
                    ? "border-brand-primary-100 bg-brand-tertiary-10 text-brand-primary-200"
                    : "border-brand-tertiary-100 bg-white text-gray-700 hover:border-brand-primary-50 hover:bg-brand-tertiary-10"
                }`}
              >
                <input
                  type="radio"
                  name={groupName}
                  value={option.id}
                  checked={checked}
                  onChange={() => setSelectedOption(option.id)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-oswald text-base transition ${
                    checked
                      ? "bg-brand-primary-100 text-white"
                      : "bg-brand-tertiary-50 text-brand-primary-100"
                  }`}
                >
                  {option.id}
                </span>
                <span className="min-w-0 flex-1 break-words">
                  {option.text}
                </span>
                {checked ? (
                  <MdCheckCircle
                    className="h-5 w-5 shrink-0 text-brand-primary-100"
                    aria-hidden="true"
                  />
                ) : null}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 flex items-center justify-between gap-3">
        {currentIndex > 0 ? (
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-brand-tertiary-100 bg-white px-5 py-2.5 text-sm font-semibold text-brand-primary-200 shadow-sm transition hover:bg-brand-tertiary-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2"
          >
            <MdChevronLeft className="h-5 w-5" aria-hidden="true" />
            Önceki
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={handleNext}
          disabled={!selectedOption}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-secondary-300 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-secondary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-brand-secondary-300"
        >
          {isLast ? "Bitir" : "Sonraki"}
          <MdChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
