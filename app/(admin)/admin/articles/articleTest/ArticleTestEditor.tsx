"use client";

import { useEffect, useMemo, useState } from "react";
import {
  MdAdd,
  MdArrowDownward,
  MdArrowUpward,
  MdCheckCircle,
  MdChecklist,
  MdErrorOutline,
  MdModeEdit,
  MdOutlineDelete,
} from "react-icons/md";
import Icon from "../../(utils)/components/icons/Icon";
import { fetchData } from "../../(utils)/lib/fetchData/fetchData";
import QuestionForm, { buttonClass } from "./QuestionForm";
import { emptyQuestion, normalizeTests, TestQuestion } from "./types";

type Props = {
  article: any;
  onSaved: (tests: TestQuestion[]) => void;
  onCancel: () => void;
  /** Reports whether there are unsaved changes, so closing can confirm. */
  onDirtyChange?: (dirty: boolean) => void;
};

/** "Request failed: 400 - {"error":"..."}" → "...". */
function apiErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  const body = message.split(" - ").slice(1).join(" - ");
  try {
    const parsed = JSON.parse(body);
    if (parsed?.error) return String(parsed.error);
  } catch {}
  return "Test kaydedilemedi. Lütfen tekrar deneyin.";
}

const iconButton =
  "flex h-8 w-8 items-center justify-center rounded-lg text-brand-primary-100 transition hover:bg-brand-tertiary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent";

export default function ArticleTestEditor({
  article,
  onSaved,
  onCancel,
  onDirtyChange,
}: Props) {
  const initial = useMemo(() => normalizeTests(article?.tests), [article]);
  const [questions, setQuestions] = useState(initial);
  /** Id of the question being edited, or "new" for the add form. */
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<TestQuestion | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const dirty = JSON.stringify(questions) !== JSON.stringify(initial);
  useEffect(() => onDirtyChange?.(dirty), [dirty, onDirtyChange]);

  const startAdd = () => {
    setDraft(emptyQuestion());
    setEditing("new");
  };

  const closeEditor = () => {
    setEditing(null);
    setDraft(null);
  };

  const saveQuestion = (question: TestQuestion) => {
    setQuestions((prev) =>
      editing === "new"
        ? [...prev, question]
        : prev.map((q) => (q.id === question.id ? question : q)),
    );
    closeEditor();
  };

  const removeQuestion = (question: TestQuestion, index: number) => {
    if (!confirm(`${index + 1}. soru silinsin mi?`)) return;
    setQuestions((prev) => prev.filter((q) => q.id !== question.id));
  };

  const move = (index: number, delta: number) =>
    setQuestions((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(index + delta, 0, item);
      return next;
    });

  const handleSave = async () => {
    if (!dirty || editing || isSaving) return;
    setError("");
    setIsSaving(true);
    try {
      await fetchData({
        apiPath: "/api/articles",
        method: "POST",
        payload: { ...article, tests: questions },
      });
      onSaved(questions);
    } catch (e) {
      setError(apiErrorMessage(e));
      setIsSaving(false);
    }
  };

  const busy = isSaving || editing !== null;

  return (
    <div className="flex flex-col gap-4 px-6 sm:px-8">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-600">
          <span className="font-semibold text-brand-primary-200">
            {questions.length}
          </span>{" "}
          soru
        </p>
        {questions.length > 0 ? (
          <button
            type="button"
            onClick={startAdd}
            disabled={busy}
            className={`${buttonClass} h-9 bg-brand-secondary-300 px-4 text-white shadow-sm hover:bg-brand-secondary-200`}
          >
            <MdAdd className="h-5 w-5" aria-hidden="true" />
            Soru ekle
          </button>
        ) : null}
      </div>

      {/* Empty state */}
      {questions.length === 0 && editing !== "new" ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-brand-tertiary-100 bg-brand-tertiary-10 px-6 py-10 text-center">
          <MdChecklist
            className="h-10 w-10 text-brand-primary-50"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-brand-primary-200">
              Bu metin için henüz soru yok
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Öğrenciler metni okuduktan sonra bu soruları cevaplar.
            </p>
          </div>
          <button
            type="button"
            onClick={startAdd}
            className={`${buttonClass} bg-brand-secondary-300 text-white shadow-sm hover:bg-brand-secondary-200`}
          >
            <MdAdd className="h-5 w-5" aria-hidden="true" />
            İlk soruyu ekle
          </button>
        </div>
      ) : null}

      {/* Questions */}
      {questions.length > 0 ? (
        <ol className="flex flex-col gap-3">
          {questions.map((q, index) =>
            editing === q.id && draft ? (
              <li key={q.id}>
                <QuestionForm
                  question={draft}
                  number={index + 1}
                  isNew={false}
                  onSave={saveQuestion}
                  onCancel={closeEditor}
                />
              </li>
            ) : (
              <li
                key={q.id}
                className="rounded-lg border border-brand-tertiary-100 bg-white p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-tertiary-50 text-xs font-semibold text-brand-primary-100">
                    {index + 1}
                  </span>
                  <p className="min-w-0 flex-1 pt-0.5 text-sm font-semibold text-gray-800">
                    {q.question}
                  </p>
                  <div className="-mr-1 -mt-1 flex shrink-0">
                    <button
                      type="button"
                      className={iconButton}
                      onClick={() => move(index, -1)}
                      disabled={busy || index === 0}
                      aria-label={`${index + 1}. soruyu yukarı taşı`}
                      title="Yukarı taşı"
                    >
                      <MdArrowUpward className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={iconButton}
                      onClick={() => move(index, 1)}
                      disabled={busy || index === questions.length - 1}
                      aria-label={`${index + 1}. soruyu aşağı taşı`}
                      title="Aşağı taşı"
                    >
                      <MdArrowDownward className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={iconButton}
                      onClick={() => {
                        setDraft(q);
                        setEditing(q.id);
                      }}
                      disabled={busy}
                      aria-label={`${index + 1}. soruyu düzenle`}
                      title="Düzenle"
                    >
                      <MdModeEdit className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={`${iconButton} text-red-600 hover:bg-red-50`}
                      onClick={() => removeQuestion(q, index)}
                      disabled={busy}
                      aria-label={`${index + 1}. soruyu sil`}
                      title="Sil"
                    >
                      <MdOutlineDelete className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <ul className="mt-3 grid gap-1.5 sm:grid-cols-2 sm:pl-10">
                  {q.options.map((option) => {
                    const correct = q.answer === option.id;
                    return (
                      <li
                        key={option.id}
                        className={`flex min-w-0 items-start gap-2 rounded-md px-2.5 py-1.5 text-sm ${
                          correct
                            ? "bg-green-50 font-medium text-green-800"
                            : "bg-brand-tertiary-10 text-gray-700"
                        }`}
                      >
                        <span
                          className={`font-semibold uppercase ${
                            correct ? "text-green-700" : "text-brand-primary-100"
                          }`}
                        >
                          {option.id})
                        </span>
                        <span className="min-w-0 flex-1 break-words">
                          {option.text}
                        </span>
                        {correct ? (
                          <>
                            <MdCheckCircle
                              className="mt-0.5 h-4 w-4 shrink-0 text-green-600"
                              aria-hidden="true"
                            />
                            <span className="sr-only">Doğru cevap</span>
                          </>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
                {!q.answer ? (
                  <p className="mt-2 text-xs text-red-600 sm:pl-10">
                    Doğru cevap seçilmemiş.
                  </p>
                ) : null}
              </li>
            ),
          )}
        </ol>
      ) : null}

      {editing === "new" && draft ? (
        <QuestionForm
          question={draft}
          number={questions.length + 1}
          isNew
          onSave={saveQuestion}
          onCancel={closeEditor}
        />
      ) : null}

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          <MdErrorOutline className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      ) : null}

      {/* Footer */}
      <div className="sticky bottom-0 -mb-5 flex flex-col-reverse gap-2 border-t border-brand-tertiary-50 bg-white py-4 sm:flex-row sm:items-center sm:justify-end">
        {dirty ? (
          <p className="text-xs text-brand-secondary-300 sm:mr-auto">
            Kaydedilmemiş değişiklikler var
          </p>
        ) : null}
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className={`${buttonClass} border border-brand-tertiary-100 bg-white text-brand-primary-200 hover:bg-brand-tertiary-10`}
        >
          İptal
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={!dirty || busy}
          title={editing ? "Önce açık soruyu kaydedin veya vazgeçin" : undefined}
          className={`${buttonClass} bg-brand-secondary-300 text-white shadow-sm hover:bg-brand-secondary-200 sm:min-w-32`}
        >
          {isSaving ? (
            <>
              <span aria-hidden="true">
                <Icon name="loading" className="h-5 w-5" />
              </span>
              Kaydediliyor
            </>
          ) : (
            "Kaydet"
          )}
        </button>
      </div>
    </div>
  );
}
