export type FieldValueType =
  | "string"
  | "number"
  | "boolean"
  | "date"
  | "multipleSelect"
  /** Treated like "string" by buildPayload (used by a few select configs). */
  | "select";

export type Option = { name: string; value: string };

/** "half" = half width from md up, "halfAlways" = half width on every size. */
export type FieldSpan = "full" | "half" | "halfAlways";

type BaseField = {
  key: string;
  name: string;
  placeholder?: string;
  required: boolean;
  disabled?: boolean;
  /** Starts a titled group when it differs from the previous field's. */
  section?: string;
  span?: FieldSpan;
  value: { key: string; type: FieldValueType; value: any };
};

export type InputField = BaseField & {
  type: "text" | "email" | "password" | "number" | "date" | "tel";
  maxlength?: number;
  min?: string;
  max?: string;
};

export type TextAreaField = BaseField & {
  type: "textarea";
  rows?: number;
  maxlength?: number;
};

export type SelectField = BaseField & {
  type: "select";
  options: Option[];
  multipleSelect?: boolean;
  asyncOption?: () => Promise<Option[] | undefined>;
  asyncOptionById?: (id: number) => Promise<Option[] | undefined>;
  /** Key of the select whose options load from this field's value. */
  dependentKey?: string;
  optionId?: number | null;
};

export type FormField = InputField | TextAreaField | SelectField;

export type FieldValues = Record<string, any>;
export type OptionIds = Record<string, number | null>;

export type FieldChange = { targetValue: any; inputKey: string };
