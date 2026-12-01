"use client";

import React, { useEffect, useState } from "react";
import { controlClass, labelClass } from "./styles";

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
  ...rest
}: SelectPropTypes) {
  const [localOptions, setLocalOptions] = useState(options as any);
  const [isLodingOption, setisLodingOption] = useState(false);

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
    <div className={`w-full text-sm ${styleClass}`}>
      {showLabel ? (
        <label className={labelClass} htmlFor={inputKey}>
          {name}
          {required ? (
            <span className="text-red-500" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      <select
        disabled={disabled}
        required={required}
        className={`${controlClass} ${multipleSelect ? "h-40 py-2" : "h-10"}`}
        id={inputKey}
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
        <option value=""> {placeholder}</option>
        {isLodingOption ? <option value="">Yükleniyor...</option> : null}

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
    </div>
  );
}

export default Select;
