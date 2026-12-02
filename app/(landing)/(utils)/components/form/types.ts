export type Option = { name: string; value: string };

/** "half" = half width from md up, "halfAlways" = half width on every size. */
export type FieldSpan = "full" | "half" | "halfAlways";

type BaseField = {
  key: string;
  label: string;
  placeholder?: string;
  required: boolean;
  span?: FieldSpan;
};

export type InputField = BaseField & {
  type: "text" | "email" | "tel";
  maxlength?: number;
  /** Browser autofill hint, e.g. "name", "email", "tel". */
  autoComplete?: string;
};

export type TextAreaField = BaseField & {
  type: "textarea";
  rows?: number;
  maxlength?: number;
};

export type SelectField = BaseField & {
  type: "select";
  options: readonly Option[];
};

export type FormField = InputField | TextAreaField | SelectField;

/** Every landing field holds a string. */
export type FieldValues = Record<string, string>;

export type FieldChange = { targetValue: string; inputKey: string };
