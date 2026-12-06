"use client";

import React, { memo, useEffect, useState } from "react";
import { MdKeyboardArrowDown } from "react-icons/md";
import type { FieldChange, Option, SelectField } from "../types";
import FieldShell, { describedBy, hasValue } from "./fieldShell";
import { controlClass } from "./styles";

type SelectProps = {
  field: SelectField;
  value: any;
  /** Id the options load from (see `asyncOptionById`). */
  optionId?: number | null;
  /** Name of the select this one depends on, for the placeholder hint. */
  dependsOn?: string;
  error?: string;
  onChange: (change: FieldChange) => void;
};

function Select({
  field,
  value,
  optionId,
  dependsOn,
  error,
  onChange,
}: SelectProps) {
  const {
    key,
    name,
    placeholder,
    required,
    disabled = false,
    options = [],
    asyncOption,
    asyncOptionById,
    multipleSelect = false,
  } = field;
  const invalid = Boolean(error);

  const [localOptions, setLocalOptions] = useState<Option[] | undefined>(
    options,
  );
  const [isLoading, setIsLoading] = useState(false);

  // Options that load once (e.g. all subscribers).
  useEffect(() => {
    if (disabled || !asyncOption) return;
    if (optionId || options.length) return;
    let cancelled = false;
    setIsLoading(true);
    asyncOption().then((res) => {
      if (cancelled) return;
      setLocalOptions(res);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
      setIsLoading(false);
    };
  }, [disabled, asyncOption, options.length, optionId]);

  // Options that depend on another field (e.g. classes of the picked subscriber).
  // A stale response for a previous id is ignored.
  useEffect(() => {
    if (disabled || !optionId || !asyncOptionById) return;
    if (options.length) return;
    let cancelled = false;
    setIsLoading(true);
    asyncOptionById(optionId).then((res) => {
      if (cancelled) return;
      setLocalOptions(res);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
      setIsLoading(false);
    };
  }, [optionId, disabled, asyncOptionById, options.length]);

  const waitingForParent = Boolean(asyncOptionById && !optionId && dependsOn);
  const placeholderText = waitingForParent
    ? `Önce ${dependsOn!.toLocaleLowerCase("tr")} seçin`
    : placeholder;
  const isEmpty = multipleSelect
    ? false
    : value === undefined ||
      value === null ||
      value === "" ||
      (Array.isArray(value) && value.length === 0);
  const hint = multipleSelect
    ? "Birden fazla seçmek için Ctrl/Cmd tuşunu basılı tutun."
    : undefined;

  return (
    <FieldShell
      inputKey={key}
      label={name}
      required={required}
      filled={hasValue(value)}
      error={error}
      hint={hint}
    >
      <div className="relative">
        <select
          disabled={disabled}
          required={required}
          className={`${controlClass(invalid)} ${
            multipleSelect
              ? "h-40 py-2"
              : `h-10 appearance-none pr-9 ${isEmpty ? "text-gray-400" : ""}`
          } [&>option]:text-gray-800`}
          id={key}
          name={name}
          value={
            multipleSelect
              ? Array.isArray(value)
                ? value
                : []
              : // Some single selects default to `[]` in formFields: treat
                // that as "nothing picked", since a single select needs a scalar.
                Array.isArray(value)
                ? ""
                : (value ?? "")
          }
          multiple={multipleSelect}
          aria-busy={isLoading || undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy(key, invalid, Boolean(hint))}
          onChange={(e) => {
            const targetValue = multipleSelect
              ? Array.from(e.target.selectedOptions).map((opt) => opt.value)
              : e.target.value;
            onChange({ targetValue, inputKey: key });
          }}
        >
          <option value=""> {placeholderText}</option>
          {isLoading ? <option value="">Yükleniyor...</option> : null}

          {!isLoading &&
            localOptions?.map((item) => (
              <option value={item.value} key={item.value}>
                {item.name}
              </option>
            ))}
        </select>
        {multipleSelect ? null : (
          <MdKeyboardArrowDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-primary-100"
          />
        )}
      </div>
    </FieldShell>
  );
}

export default memo(Select);
