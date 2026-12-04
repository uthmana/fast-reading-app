"use client";

import React, { memo, useCallback, useEffect, useMemo, useRef } from "react";
import RangeInput from "../controlPanelFormInputs/rangeInput";
import CheckboxInput from "../controlPanelFormInputs/checkboxInput";
import Select from "../controlPanelFormInputs/select";
import ResultInput from "../controlPanelFormInputs/resultInput";
import { useDebouncedWordList } from "./useDebouncedWordList";
import { getArticleById } from "./controlRequests";
import type {
  ControlChange,
  ControlData,
  SetControlData,
  ControlField,
  ControlVariant,
  RangeControl,
} from "./types";

/** Settings a lesson fixes; they can't be changed while it runs. */
const LESSON_LOCKED_KEYS = new Set([
  "level",
  "wordsPerFrame",
  "type",
  "frame",
  "grid",
  "distance",
  "letterCount",
  "scroll",
  "difficultyLevel",
]);

/** Sliders whose value decides which word list the exercise loads. */
const WORD_LIST_KEYS = new Set(["wordsPerFrame", "letterCount"]);

function normalizeValue(val: any) {
  if (val === undefined || val === null) return val;

  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return val.trim();
    }
  }

  return val;
}

/** A setting by its field key (fields name keys as strings). */
const controlValue = (data: ControlData | undefined, key: string) =>
  (data as Record<string, unknown> | undefined)?.[key];

const toText = (val: unknown) =>
  val === undefined || val === null ? "" : String(val);

type ControlBuilderProps = {
  fields: readonly ControlField[];
  className?: string;
  controlData?: ControlData;
  setControlData?: SetControlData;
  isTest?: boolean;
  pathName?: string;
  setIsLoading?: (val: boolean) => void;
  noInitialDataRequest?: boolean;
  variant?: ControlVariant;
};

/**
 * Renders the exercise settings. Values come straight from `controlData`
 * (falling back to each field's default), so there is no second copy to sync.
 */
function ControlBuilder({
  fields,
  className = "",
  controlData,
  setControlData,
  isTest,
  setIsLoading,
  pathName,
  noInitialDataRequest,
  variant = "light",
}: ControlBuilderProps) {
  // Anlama testi only lists articles that have questions.
  const hasQuestion = pathName === "anlama-testi";

  const valueOf = (field: ControlField) =>
    toText(controlValue(controlData, field.inputKey) ?? field.value.value);

  // The dropdown only lists titles: load the chosen article by id. A newer
  // choice aborts the previous request.
  const articleRequestRef = useRef<AbortController | null>(null);
  useEffect(() => () => articleRequestRef.current?.abort(), []);

  const loadArticle = useCallback(
    (id: string) => {
      articleRequestRef.current?.abort();
      articleRequestRef.current = null;
      if (!id) return;
      const controller = new AbortController();
      articleRequestRef.current = controller;
      setIsLoading?.(true);
      getArticleById(id, controller.signal)
        .then((article) => {
          if (controller.signal.aborted) return;
          setControlData?.((prev) =>
            prev?.articleSelect === id
              ? { ...prev, selectedData: article }
              : prev,
          );
        })
        .catch((error) => {
          if (!controller.signal.aborted) console.error(error);
        })
        .finally(() => {
          // Only the latest request (or one cut short by unmounting)
          // clears the loader.
          if (articleRequestRef.current === controller) {
            articleRequestRef.current = null;
            setIsLoading?.(false);
          }
        });
    },
    [setControlData, setIsLoading],
  );

  const handleChange = useCallback(
    ({ targetValue, inputKey }: ControlChange) => {
      if (inputKey === "articleSelect") {
        const id = toText(targetValue);
        setControlData?.((prev) => ({
          ...prev,
          articleSelect: id,
          selectedData: null,
        }));
        loadArticle(id);
        return;
      }

      setControlData?.((prev) => {

        // "aktif-gorme-alanini-genisletme-1": a grid above 4 needs a frame of
        // at least 5.
        if (inputKey === "grid") {
          const frameDefault = fields.find((f) => f.inputKey === "frame")
            ?.value.value;
          const frameValue = parseInt(toText(prev?.frame ?? frameDefault));
          if (frameValue < 5 && parseInt(toText(targetValue)) > 4) {
            return { ...prev, grid: 5 };
          }
        }

        return { ...prev, [inputKey]: normalizeValue(targetValue) };
      });

      // Persist the font size across visits.
      if (inputKey === "font") {
        localStorage.setItem("font", toText(targetValue));
      }
    },
    [setControlData, fields, loadArticle],
  );

  const handleWordList = useCallback(
    (_inputKey: string, data: string[]) => {
      setControlData?.((prev) => {
        const current = prev?.wordList;
        const isSame =
          Array.isArray(current) &&
          current.length === data.length &&
          current.every((word: string, index: number) => word === data[index]);

        return isSame ? prev : { ...prev, wordList: [...data] };
      });
    },
    [setControlData],
  );

  const wordListField = useMemo(
    () =>
      fields.find(
        (f): f is RangeControl =>
          f.type === "range" && !!f.asyncList && WORD_LIST_KEYS.has(f.inputKey),
      ),
    [fields],
  );
  useDebouncedWordList({
    field: wordListField,
    value: wordListField ? valueOf(wordListField) : undefined,
    enabled: !noInitialDataRequest,
    setIsLoading,
    onList: handleWordList,
  });

  if (!fields.length) return null;

  return (
    <div className={`w-full ${className}`}>
      {fields.map((field) => {
        const value = valueOf(field);

        switch (field.type) {
          case "range":
            return (
              <RangeInput
                key={field.inputKey}
                field={field}
                value={value}
                disabled={
                  (isTest && LESSON_LOCKED_KEYS.has(field.inputKey)) ||
                  field.disabled
                }
                variant={variant}
                onChange={handleChange}
              />
            );
          case "checkbox":
            return (
              <CheckboxInput
                key={field.inputKey}
                field={field}
                value={value}
                disabled={field.disabled}
                variant={variant}
                onChange={handleChange}
              />
            );
          case "select":
            return (
              <Select
                key={field.inputKey}
                field={field}
                value={value}
                optionId={
                  field.dependsOn
                    ? toText(controlValue(controlData, field.dependsOn)) ||
                      undefined
                    : undefined
                }
                hasQuestion={hasQuestion}
                disabled={isTest || field.disabled}
                variant={variant}
                setIsLoading={setIsLoading}
                onChange={handleChange}
              />
            );
          case "display":
            return (
              <ResultInput
                key={field.inputKey}
                resultDisplay={controlData?.resultDisplay ?? null}
                variant={variant}
              />
            );
          default:
            return null;
        }
      })}
    </div>
  );
}

export default memo(ControlBuilder);
