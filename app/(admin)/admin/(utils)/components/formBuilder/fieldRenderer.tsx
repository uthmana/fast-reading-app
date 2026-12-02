import React, { memo } from "react";
import Select from "./formInputs/select";
import TextArea from "./formInputs/textArea";
import TextInput from "./formInputs/textInput";
import type { FieldChange, FieldSpan, FormField } from "./types";

type FieldRendererProps = {
  field: FormField;
  value: any;
  optionId?: number | null;
  dependsOn?: string;
  error?: string;
  onChange: (change: FieldChange) => void;
};

/** Grid column classes for a field's `span` (the grid has 2 columns). */
export const SPAN_CLASS: Record<FieldSpan, string> = {
  full: "col-span-2",
  half: "col-span-2 md:col-span-1",
  halfAlways: "col-span-1",
};

/** Renders one field. Memoised, so typing re-renders only that field. */
function FieldRenderer({
  field,
  value,
  optionId,
  dependsOn,
  error,
  onChange,
}: FieldRendererProps) {
  let control: React.ReactNode;

  if (field.type === "select") {
    control = (
      <Select
        field={field}
        value={value}
        optionId={optionId}
        dependsOn={dependsOn}
        error={error}
        onChange={onChange}
      />
    );
  } else if (field.type === "textarea") {
    control = (
      <TextArea field={field} value={value} error={error} onChange={onChange} />
    );
  } else {
    control = (
      <TextInput
        field={field}
        value={value}
        error={error}
        onChange={onChange}
      />
    );
  }

  return (
    <div className={`min-w-0 ${SPAN_CLASS[field.span ?? "full"]}`}>
      {control}
    </div>
  );
}

export default memo(FieldRenderer);
