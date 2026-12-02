"use client";

import React, { memo, useEffect, useId, useState } from "react";
import { MdExpandMore } from "react-icons/md";
import type {
  ControlChange,
  ControlVariant,
  Option,
  SelectControl,
} from "../controlBuilder/types";

type SelectProps = {
  field: SelectControl;
  value: string;
  /** Value of the `dependsOn` control the options load from. */
  optionId?: string;
  /** Only list articles that have questions (comprehension test). */
  hasQuestion?: boolean;
  disabled?: boolean;
  variant?: ControlVariant;
  setIsLoading?: (val: boolean) => void;
  onChange: (change: ControlChange) => void;
};

const NO_OPTIONS: Option[] = [];

function Select({
  field,
  value,
  optionId,
  hasQuestion = false,
  disabled = false,
  variant = "light",
  setIsLoading,
  onChange,
}: SelectProps) {
  const {
    inputKey,
    name,
    placeholder,
    required = false,
    showLabel = true,
    options = NO_OPTIONS,
    asyncOption,
    asyncOptionById,
  } = field;

  const [localOptions, setLocalOptions] = useState<Option[]>(options);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  // The page and the fullscreen view both render the panel; keep ids unique.
  const id = `${inputKey}-${useId()}`;
  const isDark = variant === "dark";

  // Static options, or options that load once (e.g. categories).
  useEffect(() => {
    if (options.length || !asyncOption) {
      setLocalOptions(options);
      return;
    }
    if (disabled) return;
    let cancelled = false;
    setIsLoadingOptions(true);
    setIsLoading?.(true);
    asyncOption()
      .then((res) => {
        if (!cancelled) setLocalOptions(res);
      })
      .catch((error) => console.error(error))
      .finally(() => {
        if (cancelled) return;
        setIsLoadingOptions(false);
        setIsLoading?.(false);
      });
    return () => {
      cancelled = true;
      setIsLoadingOptions(false);
      setIsLoading?.(false);
    };
  }, [options, asyncOption, disabled, setIsLoading]);

  // Options that load from another control (articles of the chosen category).
  // A newer id aborts the request for the previous one.
  useEffect(() => {
    if (disabled || !optionId || !asyncOptionById || options.length) return;
    const controller = new AbortController();
    setIsLoadingOptions(true);
    setIsLoading?.(true);
    asyncOptionById(optionId, hasQuestion, controller.signal)
      .then((res) => setLocalOptions(res))
      .catch((error) => {
        if (!controller.signal.aborted) console.error(error);
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        setIsLoadingOptions(false);
        setIsLoading?.(false);
      });
    return () => {
      controller.abort();
      setIsLoadingOptions(false);
      setIsLoading?.(false);
    };
  }, [optionId, hasQuestion, disabled, asyncOptionById, options.length, setIsLoading]);

  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5 text-sm">
      {showLabel ? (
        <label
          className={`font-semibold ${isDark ? "text-white" : "text-brand-primary-200"}`}
          htmlFor={id}
        >
          {name}
          {required ? (
            <span className="ml-0.5 text-red-500" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      <div className="relative">
        <select
          aria-label={showLabel ? undefined : (placeholder ?? "Seçiniz")}
          aria-busy={isLoadingOptions || undefined}
          disabled={disabled}
          required={required}
          className={`w-full appearance-none truncate rounded-lg border border-brand-tertiary-100 bg-white pl-3 pr-9 text-gray-800 shadow-sm transition focus:border-brand-primary-50 focus:outline-none focus:ring-2 focus:ring-brand-primary-50/40 disabled:cursor-not-allowed disabled:opacity-60 ${
            isDark ? "h-9 text-xs" : "h-11"
          }`}
          id={id}
          name={inputKey}
          value={value}
          onChange={(e) => {
            const selectedData = localOptions.find(
              (item) => item.value === e.target.value,
            );
            onChange({ targetValue: e.target.value, inputKey, selectedData });
          }}
        >
          <option value="">{placeholder}</option>
          {isLoadingOptions ? <option value="">Yükleniyor…</option> : null}

          {!isLoadingOptions &&
            localOptions.map((item) => (
              <option value={item.value} key={item.value}>
                {item.name}
              </option>
            ))}
        </select>
        <MdExpandMore
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-primary-100"
        />
      </div>
    </div>
  );
}

export default memo(Select);
