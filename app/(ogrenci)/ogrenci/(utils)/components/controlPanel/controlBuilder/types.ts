export type Option = { name: string; value: string };

export type ControlVariant = "light" | "dark";

type ControlValueType = "number" | "string" | "boolean" | "object";

type BaseControl = {
  inputKey: string;
  name?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  /** Default value, used until `controlData` has one for `inputKey`. */
  value: { key: string; type: ControlValueType; value: unknown };
};

export type RangeControl = BaseControl & {
  type: "range";
  min: string;
  max: string;
  step?: string;
  /** Shown instead of the raw value, e.g. level → speed. */
  valueMap?: Record<string | number, string | number>;
  /** Shows `/images/objects/icon{value}.png` as the value. */
  showRangeIcon?: boolean;
  /** Shows a swatch from `colorList` as the value. */
  showRangeColor?: boolean;
  colorList?: Record<string, string>;
  /** Loads the exercise's word list for the slider value (debounced). */
  asyncList?: (
    count: number,
    signal?: AbortSignal,
  ) => Promise<string[] | null | undefined>;
};

export type SelectControl = BaseControl & {
  type: "select";
  placeholder?: string;
  showLabel?: boolean;
  options?: Option[];
  /** Options that load once. */
  asyncOption?: () => Promise<Option[]>;
  /** Options that load from the value of the `dependsOn` control. */
  asyncOptionById?: (
    id: string,
    hasQuestion: boolean,
    signal?: AbortSignal,
  ) => Promise<Option[]>;
  dependsOn?: string;
};

export type CheckboxControl = BaseControl & { type: "checkbox" };

export type DisplayControl = BaseControl & { type: "display" };

export type ControlField =
  | RangeControl
  | SelectControl
  | CheckboxControl
  | DisplayControl;

export type ControlChange = {
  targetValue: unknown;
  inputKey: string;
  selectedData?: Option;
};

/** Brain exercise score shown in the control panel. */
export type ResultDisplay = { right: number; wrong: number; net: number };

/** The article an exercise or test reads (answers are never included). */
export type SelectedArticle = {
  id: number;
  title?: string;
  description: string;
  tests?: unknown;
};

/**
 * Settings of the running exercise, owned by LessonExerciseClient /
 * LessonTestClient and edited by the control panel. Slider values arrive as
 * numbers (normalizeValue); `font` is a string from localStorage until the
 * slider is moved. Per-exercise keys are optional.
 */
export type ControlData = {
  font: string | number;
  level: number;
  wordsPerFrame: number;
  categorySelect: string;
  articleSelect: string;
  selectedData: SelectedArticle | null;
  type?: number;
  objectIcon?: number;
  letterCount?: number;
  distance?: number;
  difficultyLevel?: number;
  frame?: number;
  grid?: number;
  color?: number;
  perspectivecolor?: number;
  scroll?: boolean;
  wordList?: string[];
  resultDisplay?: ResultDisplay;
};

export type SetControlData = React.Dispatch<React.SetStateAction<ControlData>>;
