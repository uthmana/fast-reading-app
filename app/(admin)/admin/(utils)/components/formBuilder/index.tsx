"use client";

import React, { useState } from "react";
import TextInput from "./formInputs/textInput";
import Select from "./formInputs/select";
import TextArea from "./formInputs/textArea";
import { MdErrorOutline } from "react-icons/md";
import Button from "./button/button";
import formFields from "./formFields";
import { convertToISO8601 } from "../../helpers";

type FormId = keyof typeof formFields;

type FormBuilderProps = {
  id: FormId;
  data?: any;
  formTitle?: string;
  isSubmitting?: boolean;
  resError?: string;
  className?: string;
  onSubmit: (args: {
    isValid: boolean;
    formData: any;
    event: React.FormEvent;
  }) => void;
  submitBtnProps?: {
    text: string;
    type: "button" | "submit" | "reset";
  };
};

export default function FormBuilder({
  onSubmit,
  data,
  id,
  formTitle,
  isSubmitting,
  resError,
  className,
  submitBtnProps,
}: FormBuilderProps) {
  let fieldsData = formFields[id] || undefined;

  if (!fieldsData && !data) {
    return null;
  }

  if (fieldsData && data) {
    fieldsData = [...formFields[id]].map((fd: any) => {
      const value = data[fd.key];

      if (value !== undefined) {
        return {
          ...fd,
          value: {
            ...fd.value,
            value: fd?.multipleSelect ? value : value?.toString(),
          },
        };
      }
      return fd;
    });
  }

  fieldsData = [...fieldsData].map((fd: any) => {
    // check for dependentKey and update its optionId if exists
    if (fd.type === "select" && fd.optionId !== undefined) {
      const value = [...fieldsData].find(
        (d: any) => fd.key === d.dependentKey,
      )?.value;
      const optionId =
        fd.value.type === "number" && value?.value
          ? parseInt(value?.value?.toString())
          : null;
      return { ...fd, optionId };
    }
    return fd;
  });

  const [formData, setFormData] = useState(fieldsData as any);
  const [newData, setNewData] = useState(data);
  const [isFormValid, setIsFormValid] = useState(true);
  const [isFormTouched, setIsFormTouched] = useState(false);

  const handleChange = ({
    targetValue,
    inputKey,
  }: {
    targetValue: any; // can be string, number, object, etc.
    inputKey: string;
  }) => {
    setIsFormTouched(true);
    // update formData
    let newValues = formData.map((d: any) => {
      if (d.key === inputKey) {
        return { ...d, value: { ...d.value, value: targetValue } };
      }
      return d;
    });

    // check for dependentKey and update its optionId if exists
    const dependentKey = newValues.find(
      (d: any) => d.key === inputKey,
    )?.dependentKey;
    if (dependentKey) {
      newValues = [...newValues].map((d: any) => {
        if (d.key === dependentKey) {
          return { ...d, optionId: parseInt(targetValue) };
        }
        return d;
      });
    }
    setFormData(newValues);
    // build newData for submission
    const newDataObj = newValues.reduce(
      (acc: any, newVal: any) => {
        let val: any = newVal.value.value;

        switch (newVal.value.type) {
          case "number":
            val = Number(val);
            break;
          case "boolean":
            val = val === "true" || val === true;
            break;
          case "date":
            val = convertToISO8601(val);
            break;
          case "multipleSelect":
            val = Array.isArray(val) ? val : [];
            break;

          default:
            val = Array.isArray(val) ? val : val?.toString()?.trim();
        }

        acc[newVal.key] = val;
        return acc;
      },
      {} as Record<string, any>,
    );

    setNewData(newDataObj);
    setIsFormValid(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    const isValid = formData.every((fd: any) => {
      if (!fd.required) return true;

      if (fd.multipleSelect) {
        return Array.isArray(fd.value?.value) && fd.value.value.length > 0;
      }

      return Boolean(fd.value?.value);
    });
    onSubmit({
      isValid,
      formData: { ...(data ? data : {}), ...newData },
      event: e,
    });
    setIsFormValid(isValid);
  };

  return (
    <form
      autoComplete="off"
      className={`w-full overflow-y-auto ${className}`}
      onSubmit={handleFormSubmit}
    >
      {formTitle ? (
        <h2 className="mb-5 font-oswald text-xl font-semibold text-brand-primary-200">
          {formTitle}
        </h2>
      ) : null}

      <div className="flex w-full flex-wrap gap-x-3 gap-y-4">
        {formData.map(
          (
            v: {
              section?: string;
              type: string;
              placeholder: string;
              options: any;
              value: any;
              key: string;
              name: string;
              required: boolean;
              disabled: boolean;
              rows: number;
              maxlength: number;
              styleClass: string;
              asyncOption: () => any;
              multipleSelect: boolean;
              min: string;
              max: string;
              optionId: any;
              asyncOptionById: any;
            },
            idx: number,
          ) => {
            // Optional `section` on a field starts a titled group.
            const prevSection =
              idx > 0 ? formData[idx - 1]?.section : undefined;
            const heading =
              v.section && v.section !== prevSection ? (
                <h3
                  key={`section-${v.section}`}
                  className={`flex w-full items-center gap-3 text-xs font-semibold uppercase tracking-wide text-brand-primary-100 ${
                    idx > 0 ? "mt-3" : ""
                  }`}
                >
                  {v.section}
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 bg-brand-tertiary-100"
                  />
                </h3>
              ) : null;
            const field = renderField(v, idx);
            return heading ? (
              <React.Fragment key={`group-${idx}`}>
                {heading}
                {field}
              </React.Fragment>
            ) : (
              field
            );
          },
        )}
      </div>

      {!isFormValid || resError ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          <MdErrorOutline
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            {!isFormValid ? <p>Lütfen zorunlu (*) alanları doldurun.</p> : null}
            {resError ? <p>{resError}</p> : null}
          </div>
        </div>
      ) : null}

      <div className="mt-6 flex justify-end border-t border-brand-tertiary-50 pt-5">
        <Button
          text={submitBtnProps?.text || "Kaydet"}
          type={submitBtnProps?.type || "button"}
          className="!w-full !rounded-lg !bg-brand-secondary-300 !px-6 font-semibold shadow-sm transition hover:!bg-brand-secondary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2 sm:!w-auto sm:min-w-40"
          isSubmiting={isSubmitting}
          disabled={isSubmitting || !isFormTouched}
        />
      </div>
    </form>
  );

  function renderField(v: any, idx: number) {
    if (v.type === "select") {
      return (
        <Select
          key={idx + v.type}
          asyncOption={v?.asyncOption}
          placeholder={v?.placeholder}
          options={v.options}
          value={v.value}
          optionId={v?.optionId}
          asyncOptionById={v?.asyncOptionById}
          onChange={handleChange}
          inputKey={v.key}
          name={v.name}
          required={v.required}
          disabled={v.disabled}
          styleClass={v.styleClass}
          multipleSelect={v.multipleSelect}
        />
      );
    }

    if (v.type === "textarea") {
      return (
        <TextArea
          key={idx + v.type}
          placeholder={v.placeholder}
          type={v.type}
          value={v.value}
          onChange={handleChange}
          inputKey={v.key}
          name={v.name}
          required={v.required}
          disabled={v.disabled}
          rows={v.rows}
          maxlength={v?.maxlength}
          styleClass={v?.styleClass}
        />
      );
    }

    return (
      <TextInput
        placeholder={v.placeholder}
        type={v.type}
        value={v.value}
        key={idx + v.type}
        inputKey={v.key}
        name={v.name}
        onChange={handleChange}
        required={v.required}
        disabled={v?.disabled}
        maxlength={v?.maxlength}
        styleClass={v?.styleClass}
        min={v?.min}
        max={v?.max}
      />
    );
  }
}
