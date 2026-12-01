import React, { useEffect, useId, useRef } from "react";

type InputProps = {
  placeholder?: string;
  value?: { value: string | number; key: string; type: string };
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
  maxlength?: number;
  styleClass?: string;
  min?: string;
  max?: string;
  step?: string;
  showRangeIcon?: boolean;
  showRangeColor?: boolean;
  description?: string;
  colorList?: any;
  valueMap?: any;
  showLabel?: boolean;
  labelClassName?: string;
  handleAsyncList?: (inputKey: string, data: any) => void;
  asyncList?: any;
  wordList?: string[];
  setIsLoading?: (val: boolean) => void;
  variant?: "light" | "dark";
};

// Field configs carry colour classes from the old green bar; colours now
// come from `variant`.
const stripColorClasses = (cls: string) =>
  cls
    .split(/\s+/)
    .filter((c) => !/^!?text-(white|black)$/.test(c))
    .join(" ");

function TextInput(props: InputProps) {
  const {
    placeholder,
    type,
    required = false,
    value,
    name,
    onChange,
    inputKey,
    disabled,
    maxlength,
    styleClass = "",
    labelClassName = "",
    step,
    showRangeIcon = false,
    showRangeColor = false,
    showLabel = true,
    description,
    min,
    max,
    colorList,
    valueMap,
    asyncList,
    wordList,
    handleAsyncList,
    setIsLoading,
    variant = "light",
    ...rest
  } = props;

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const debounceDelay = 1000; // ms
  const asyncListInputKeys = ["wordsPerFrame", "letterCount"];
  // The page and the fullscreen view both render the panel; keep ids unique.
  const id = `${inputKey}-${useId()}`;
  const descriptionId = `${id}-desc`;
  const isDark = variant === "dark";
  const isRange = type === "range";

  useEffect(() => {
    if (!asyncList || !asyncListInputKeys.includes(inputKey)) return;
    const getWordList = async () => {
      try {
        if (setIsLoading) setIsLoading(true);
        const res = await asyncList(
          parseInt(value?.value?.toString() || "1"),
          1,
        );

        if (handleAsyncList) {
          handleAsyncList(inputKey, res);
        }
        if (setIsLoading) setIsLoading(false);
      } catch (error) {
        console.error(error);
      }
    };

    timeoutRef.current = setTimeout(() => {
      getWordList();
    }, debounceDelay);

    return () => clearTimeout(timeoutRef.current!);
  }, [value?.value, inputKey, asyncList, handleAsyncList]);

  const displayValue =
    valueMap && value?.value ? valueMap[value?.value] : value?.value;

  return (
    <div
      className={`flex w-full min-w-0 flex-col text-sm ${isDark ? "gap-1" : "gap-1.5"} ${stripColorClasses(styleClass)}`}
      title={isDark ? description : undefined}
    >
      {showLabel ? (
        <div className="flex items-center justify-between gap-2">
          <label
            className={`truncate font-semibold ${
              isDark ? "text-xs text-white" : "text-brand-primary-200"
            } ${labelClassName}`}
            htmlFor={id}
          >
            {name}
            {!isRange && required ? (
              <span className="ml-0.5 text-red-500" aria-hidden="true">
                *
              </span>
            ) : null}
          </label>

          {isRange ? (
            <span
              className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full font-oswald font-semibold tabular-nums ${
                isDark
                  ? "h-6 min-w-[2rem] bg-white/15 px-2 text-xs text-white"
                  : "h-8 min-w-[2.5rem] bg-brand-tertiary-50 px-2.5 text-sm text-brand-primary-100"
              }`}
            >
              {showRangeIcon ? (
                <img
                  className={`object-contain ${isDark ? "h-5 w-5" : "h-6 w-6"}`}
                  src={`/images/objects/icon${value?.value}.png`}
                  alt=""
                />
              ) : null}
              {showRangeColor ? (
                <span
                  aria-hidden="true"
                  className={`rounded-full ring-2 ring-white ${isDark ? "h-4 w-4" : "h-5 w-5"}`}
                  style={{
                    backgroundColor: colorList?.[value?.value ?? "1"],
                  }}
                />
              ) : null}
              {showRangeIcon || showRangeColor ? null : displayValue}
            </span>
          ) : null}
        </div>
      ) : null}

      <input
        autoComplete={`new-${type}`}
        maxLength={maxlength}
        required={required}
        id={id}
        name={inputKey}
        aria-describedby={description ? descriptionId : undefined}
        aria-valuetext={isRange ? `${displayValue ?? ""}` : undefined}
        className={
          isRange
            ? "h-2 w-full cursor-pointer appearance-auto accent-brand-secondary-300 disabled:cursor-not-allowed disabled:opacity-50"
            : `h-11 w-full rounded-lg border border-brand-tertiary-100 bg-white px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-primary-50 disabled:opacity-50`
        }
        min={min}
        max={max}
        placeholder={placeholder}
        type={type}
        step={step}
        value={value?.value}
        inputMode={type === "tel" ? "numeric" : undefined}
        onChange={(e) => {
          let nextValue = e.target.value;

          if (type === "tel") {
            nextValue = nextValue.replace(/\D/g, "");
            if (maxlength) nextValue = nextValue.slice(0, maxlength);
          }

          onChange({ targetValue: nextValue, value, inputKey });
        }}
        disabled={disabled}
        {...rest}
      />

      {isRange && !isDark && (min || max) ? (
        <div
          aria-hidden="true"
          className={`flex justify-between text-[11px] tabular-nums ${
            isDark ? "text-white/50" : "text-gray-400"
          }`}
        >
          <span>{min}</span>
          <span>{max}</span>
        </div>
      ) : null}

      {description && !isDark ? (
        <p
          id={descriptionId}
          className={`text-xs leading-snug ${isDark ? "text-white/70" : "text-gray-500"}`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

export default TextInput;
