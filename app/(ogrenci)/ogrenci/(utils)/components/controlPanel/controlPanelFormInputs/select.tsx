"use client";

import React, { useEffect, useId, useState } from "react";
import { MdExpandMore } from "react-icons/md";

type SelectPropTypes = {
  placeholder?: string;
  options?: Array<{ name: string; value: string }>;
  value: any;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  showLabel?: boolean;
  onChange: (e: {
    targetValue: string | string[];
    value: string;
    inputKey: string;
    selectedData: any;
  }) => void;
  inputKey: string;
  styleClass?: string;
  asyncOption?: () => any;
  asyncOptionById?: (categoryId: string, hasQuestion: boolean) => any;
  multipleSelect?: boolean;
  optionId?: string;
  setAsyncOptions?: (data: any) => any;
  setIsLoading?: (val: boolean) => any;
  hasQuestion?: boolean;
  variant?: "light" | "dark";
};

function Select({
  placeholder,
  options = [],
  name,
  required = false,
  value,
  onChange,
  inputKey,
  showLabel = true,
  disabled = false,
  styleClass = "",
  asyncOption,
  multipleSelect = false,
  asyncOptionById,
  optionId,
  setAsyncOptions,
  setIsLoading,
  hasQuestion = false,
  variant = "light",
  ...rest
}: SelectPropTypes) {
  const [localOptions, setLocalOptions] = useState(options as any);
  const [isLodingOption, setisLodingOption] = useState(false);
  // The page and the fullscreen view both render the panel; keep ids unique.
  const id = `${inputKey}-${useId()}`;
  const isDark = variant === "dark";

  useEffect(() => {
    if (disabled || !asyncOption) return;
    if (!optionId && !options.length && asyncOption) {
      const getOptions = async () => {
        setisLodingOption(true);
        if (setIsLoading) setIsLoading(true);
        const res = await asyncOption();
        setLocalOptions(res);
        setisLodingOption(false);
        if (setIsLoading) setIsLoading(false);
      };
      getOptions();
    }
  }, [disabled, asyncOption, options.length, optionId, setIsLoading]);

  useEffect(() => {
    if (disabled || !optionId || !asyncOptionById) return;
    if (!options.length) {
      const getOptions = async () => {
        setisLodingOption(true);
        if (setIsLoading) setIsLoading(true);
        const res = await asyncOptionById(optionId, hasQuestion);
        setLocalOptions(res);
        if (setAsyncOptions) {
          setAsyncOptions({ options: res, inputKey });
        }
        setisLodingOption(false);
        if (setIsLoading) setIsLoading(false);
      };
      getOptions();
    }
  }, [optionId, disabled, asyncOptionById, setAsyncOptions]);

  return (
    <div
      className={`flex w-full min-w-0 flex-col gap-1.5 text-sm ${styleClass}`}
    >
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
          aria-busy={isLodingOption || undefined}
          disabled={disabled}
          required={required}
          className={`w-full appearance-none truncate rounded-lg border border-brand-tertiary-100 bg-white pl-3 pr-9 text-gray-800 shadow-sm transition focus:border-brand-primary-50 focus:outline-none focus:ring-2 focus:ring-brand-primary-50/40 disabled:cursor-not-allowed disabled:opacity-60 ${
            multipleSelect ? "!h-[160px] !pr-3" : isDark ? "h-9 text-xs" : "h-11"
          }`}
          id={id}
          name={name}
          value={
            multipleSelect
              ? Array.isArray(value?.value)
                ? value.value
                : []
              : (value?.value ?? "")
          }
          multiple={multipleSelect}
          onChange={(e) => {
            const newValue = multipleSelect
              ? Array.from(e.target.selectedOptions).map((opt) => opt.value)
              : e.target.value;
            const selectedData = localOptions?.find(
              (item: any) => item.value?.toString() === e.target.value,
            );
            onChange({ targetValue: newValue, value, inputKey, selectedData });
          }}
          {...rest}
        >
          <option value="">{placeholder}</option>
          {isLodingOption ? <option value="">Yükleniyor…</option> : null}

          {!isLodingOption &&
            localOptions?.map(
              (item: { name: string; value: string }, idx: number) => {
                return (
                  <option value={item.value} key={idx}>
                    {item.name}
                  </option>
                );
              },
            )}
        </select>
        {!multipleSelect ? (
          <MdExpandMore
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-primary-100"
          />
        ) : null}
      </div>
    </div>
  );
}

export default Select;
