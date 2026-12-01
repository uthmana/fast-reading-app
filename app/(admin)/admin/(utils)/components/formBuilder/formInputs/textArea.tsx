import React from "react";
import { controlClass, labelClass } from "./styles";

type TextAreaProps = {
  placeholder?: string;
  value: { value: string | number; key: string; type: string };
  name?: string;
  type?: string;
  required?: boolean;
  onChange: (args: {
    targetValue: string;
    value: any;
    inputKey: string;
  }) => void;
  inputKey: string;
  disabled?: boolean;
  rows?: number;
  maxlength?: number;

  styleClass: string;
};

function TextArea(props: TextAreaProps) {
  const {
    placeholder,
    value,
    required = false,
    name,
    onChange,
    inputKey,
    disabled,
    rows = 4,
    maxlength,
    styleClass = "",
    ...rest
  } = props;

  return (
    <div className={`w-full text-sm ${styleClass}`}>
      <label className={labelClass} htmlFor={inputKey}>
        {name}
        {required ? (
          <span className="text-red-500" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      <textarea
        disabled={disabled}
        required={required}
        className={`${controlClass} py-2`}
        id={inputKey}
        name={name}
        rows={rows}
        maxLength={maxlength}
        placeholder={placeholder}
        value={value?.value}
        onChange={(e) =>
          onChange({ targetValue: e.target.value, value, inputKey })
        }
        {...rest}
      />
    </div>
  );
}

export default TextArea;
