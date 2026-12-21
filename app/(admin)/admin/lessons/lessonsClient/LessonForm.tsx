"use client";

import { useId, useState, useTransition } from "react";
import {
  MdAdd,
  MdArrowDownward,
  MdArrowUpward,
  MdDeleteOutline,
  MdErrorOutline,
  MdExpandLess,
  MdTune,
} from "react-icons/md";
import { speedMap } from "@/app/(student)/ogrenci/(utils)/constants/constants";
import { controlClass, labelClass } from "../../(utils)/components/formBuilder/formInputs/styles";
import Icon from "../../(utils)/components/icons/Icon";
import { studyGroupOptions } from "../../(utils)/constants/constant";
import {
  configFieldsFor,
  defaultExerciseConfig,
  isTestExercise,
  LessonConfigEntry,
  LessonConfigField,
  MIN_DURATION_MAX_SEC,
  MIN_DURATION_MIN_SEC,
  speedStep,
} from "../../(utils)/constants/lessonConfig";
import type { LessonCatalogItem } from "../../(utils)/lib/dataRequest";
import { updateDefaultLesson } from "./actions";
import type { DefaultLesson } from "./LessonsClient";
import NumberField from "./NumberField";

type Props = {
  lesson: DefaultLesson;
  lessons: DefaultLesson[];
  catalog: LessonCatalogItem[];
  onSaved: () => void;
  onCancel: () => void;
};

type Row = {
  key: string;
  pathName: string;
  title: string;
  minDuration: number;
  config: LessonConfigEntry[] | null;
};

const button =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

const iconButton =
  "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-tertiary-100 bg-white text-brand-primary-200 transition hover:bg-brand-tertiary-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50 disabled:cursor-not-allowed disabled:opacity-40";

const groupName = (group: string) =>
  studyGroupOptions.find((option) => option.value === group)?.name ?? group;

const durationValid = (seconds: number) =>
  Number.isInteger(seconds) &&
  seconds >= MIN_DURATION_MIN_SEC &&
  seconds <= MIN_DURATION_MAX_SEC;

/**
 * Whether a speed in the row's config isn't a speedMap value (e.g. an old
 * typo such as 530). Students then get the exercise's default speed, so the
 * admin has to pick one before saving.
 */
const hasBadSpeed = (row: Row) => {
  const speedKeys = (configFieldsFor(row.pathName) ?? [])
    .filter((field) => field.speed)
    .map((field) => field.key);
  return (row.config ?? []).some((entry) =>
    speedKeys.some(
      (key) => key in entry && speedStep(entry[key]) === undefined,
    ),
  );
};

const snapshot = (rows: Row[]) =>
  JSON.stringify(rows.map(({ key: _key, ...row }) => row));

export default function LessonForm({
  lesson,
  lessons,
  catalog,
  onSaved,
  onCancel,
}: Props) {
  const formId = useId();
  const [initialRows] = useState<Row[]>(() =>
    lesson.LessonExercise.map((exercise) => ({
      key: String(exercise.id),
      pathName: exercise.pathName,
      title: (exercise.title ?? "").trim(),
      minDuration: exercise.minDuration,
      config: exercise.config,
    })),
  );
  const [rows, setRows] = useState(initialRows);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [toAdd, setToAdd] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const unchanged = snapshot(rows) === snapshot(initialRows);
  const invalid =
    rows.length === 0 ||
    rows.some((row) => !durationValid(row.minDuration) || hasBadSpeed(row));

  const update = (key: string, patch: Partial<Row>) =>
    setRows((prev) =>
      prev.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );

  const move = (index: number, by: -1 | 1) =>
    setRows((prev) => {
      const next = [...prev];
      const [row] = next.splice(index, 1);
      next.splice(index + by, 0, row);
      return next;
    });

  const remove = (key: string) => {
    setRows((prev) => prev.filter((row) => row.key !== key));
    if (openKey === key) setOpenKey(null);
  };

  const add = () => {
    const item = catalog.find((entry) => entry.pathName === toAdd);
    if (!item) return;
    const key = `new-${Date.now()}`;
    setRows((prev) => [
      ...prev,
      {
        key,
        pathName: item.pathName,
        title: item.title,
        minDuration: 180,
        config: defaultExerciseConfig(item.pathName, lesson.order, lessons),
      },
    ]);
    setToAdd("");
  };

  // From the latest state, so two commits in one event can't undo each other.
  const setConfigValue = (
    row: Row,
    group: string,
    field: LessonConfigField,
    value: number,
  ) =>
    setRows((prev) =>
      prev.map((item) =>
        item.key === row.key
          ? {
              ...item,
              config: (item.config ?? []).map((entry) =>
                entry.group === group ? { ...entry, [field.key]: value } : entry,
              ),
            }
          : item,
      ),
    );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid || unchanged || isPending) return;
    setError("");
    startTransition(async () => {
      const result = await updateDefaultLesson({
        lessonId: lesson.id,
        exercises: rows.map(({ pathName, minDuration, config }) => ({
          pathName,
          minDuration,
          config,
        })),
      });
      if (!result.success) {
        setError(result.message);
        return;
      }
      onSaved();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 px-6 sm:px-8">
      <section aria-labelledby={`${formId}-list`} className="min-w-0">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id={`${formId}-list`}
            className="font-oswald text-lg text-brand-primary-200"
          >
            Egzersizler
          </h2>
          <span className="rounded-full bg-brand-tertiary-50 px-2.5 py-1 text-xs font-semibold text-brand-primary-100">
            {rows.length} egzersiz
          </span>
        </div>

        {rows.length === 0 ? (
          <p className="rounded-xl border border-dashed border-brand-tertiary-100 bg-brand-tertiary-10 px-4 py-6 text-center text-sm text-gray-500">
            Derste en az bir egzersiz olmalı. Aşağıdan egzersiz ekleyin.
          </p>
        ) : (
          <ol className="flex flex-col gap-3">
            {rows.map((row, index) => {
              const fields = configFieldsFor(row.pathName) ?? [];
              const shownFields = row.config
                ? fields.filter((field) => field.key in (row.config?.[0] ?? {}))
                : [];
              const isTest = isTestExercise(row.pathName);
              const durationId = `${formId}-duration-${row.key}`;
              const badDuration = !durationValid(row.minDuration);
              const badSpeed = hasBadSpeed(row);
              const isOpen = openKey === row.key;
              const panelId = `${formId}-config-${row.key}`;

              return (
                <li
                  key={row.key}
                  className="min-w-0 rounded-xl border border-brand-tertiary-100 bg-white shadow-sm"
                >
                  <div className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-primary-200 text-sm font-semibold text-white"
                      aria-hidden="true"
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-brand-primary-200">
                        {row.title}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {row.pathName}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <label htmlFor={durationId} className="text-xs text-gray-500">
                        Süre (dk)
                      </label>
                      <NumberField
                        id={durationId}
                        min={MIN_DURATION_MIN_SEC / 60}
                        max={MIN_DURATION_MAX_SEC / 60}
                        step={0.5}
                        value={Number((row.minDuration / 60).toFixed(2))}
                        disabled={isPending || isTest}
                        title={
                          isTest
                            ? "Testlerde süre sınırı yok: test kaydedilince tamamlanır."
                            : undefined
                        }
                        onCommit={(minutes) =>
                          update(row.key, {
                            minDuration: Math.round(minutes * 60),
                          })
                        }
                        aria-invalid={badDuration || undefined}
                        className={`${controlClass(badDuration)} h-9 w-20`}
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        className={iconButton}
                        onClick={() => move(index, -1)}
                        disabled={isPending || index === 0}
                        aria-label={`${row.title} yukarı taşı`}
                      >
                        <MdArrowUpward className="h-5 w-5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className={iconButton}
                        onClick={() => move(index, 1)}
                        disabled={isPending || index === rows.length - 1}
                        aria-label={`${row.title} aşağı taşı`}
                      >
                        <MdArrowDownward className="h-5 w-5" aria-hidden="true" />
                      </button>
                      {fields.length > 0 ? (
                        <button
                          type="button"
                          className={`${iconButton} ${isOpen ? "bg-brand-tertiary-50" : ""}`}
                          onClick={() => setOpenKey(isOpen ? null : row.key)}
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          aria-label={`${row.title} ayarları`}
                        >
                          {isOpen ? (
                            <MdExpandLess className="h-5 w-5" aria-hidden="true" />
                          ) : (
                            <MdTune className="h-5 w-5" aria-hidden="true" />
                          )}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className={`${iconButton} text-red-600 hover:bg-red-50`}
                        onClick={() => remove(row.key)}
                        disabled={isPending}
                        aria-label={`${row.title} dersten çıkar`}
                      >
                        <MdDeleteOutline className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {badSpeed ? (
                    <p className="px-3 pb-2 text-xs text-red-600">
                      Geçersiz hız değeri var: ayarlardan geçerli bir hız
                      seçin.
                    </p>
                  ) : null}
                  {badDuration ? (
                    <p className="px-3 pb-2 text-xs text-red-600">
                      Süre {MIN_DURATION_MIN_SEC / 60}–{MIN_DURATION_MAX_SEC / 60}{" "}
                      dakika arasında olmalı.
                    </p>
                  ) : null}

                  {isOpen ? (
                    <div
                      id={panelId}
                      className="border-t border-brand-tertiary-50 bg-brand-tertiary-10 p-3"
                    >
                      {row.config && shownFields.length > 0 ? (
                        <>
                          <div className="overflow-x-auto rounded-lg border border-brand-tertiary-100 bg-white">
                            <table className="w-full min-w-max text-sm">
                              <caption className="sr-only">
                                {row.title} eğitim grubu ayarları
                              </caption>
                              <thead className="bg-brand-tertiary-50 text-left text-brand-primary-200">
                                <tr>
                                  <th scope="col" className="px-3 py-2 font-semibold">
                                    Eğitim Grubu
                                  </th>
                                  {shownFields.map((field) => (
                                    <th
                                      key={field.key}
                                      scope="col"
                                      className="px-3 py-2 font-semibold"
                                    >
                                      {field.label}
                                      <span className="ml-1 text-xs font-normal text-gray-500">
                                        ({field.min}–{field.max})
                                      </span>
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {row.config.map((entry) => (
                                  <tr
                                    key={entry.group}
                                    className="border-t border-brand-tertiary-50"
                                  >
                                    <th
                                      scope="row"
                                      className="whitespace-nowrap px-3 py-2 text-left font-medium text-gray-700"
                                    >
                                      {groupName(entry.group)}
                                    </th>
                                    {shownFields.map((field) => {
                                      const raw = entry[field.key];
                                      const step = field.speed
                                        ? speedStep(raw)
                                        : undefined;
                                      const badCell =
                                        !!field.speed && step === undefined;
                                      const shown = field.speed
                                        ? (step ?? "")
                                        : Number(raw);
                                      return (
                                        <td key={field.key} className="px-3 py-2">
                                          <div className="flex items-center gap-2">
                                            <NumberField
                                              min={field.min}
                                              max={field.max}
                                              value={shown}
                                              disabled={isPending}
                                              aria-label={`${groupName(entry.group)} ${field.label}`}
                                              onCommit={(value) =>
                                                setConfigValue(
                                                  row,
                                                  entry.group,
                                                  field,
                                                  field.speed ? speedMap[value] : value,
                                                )
                                              }
                                              aria-invalid={badCell || undefined}
                                              className={`${controlClass(badCell)} h-9 w-20`}
                                            />
                                            {field.speed ? (
                                              <span className="whitespace-nowrap text-xs text-gray-500">
                                                {badCell ? `Geçersiz: ${raw}` : `${raw} ms`}
                                              </span>
                                            ) : null}
                                          </div>
                                        </td>
                                      );
                                    })}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs text-gray-500">
                              Hız 1 en yavaştır. Listede olmayan eğitim grupları
                              en yakın grubun ayarını kullanır.
                            </p>
                            <button
                              type="button"
                              onClick={() => update(row.key, { config: null })}
                              disabled={isPending}
                              className="text-sm font-semibold text-red-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary-50"
                            >
                              Ders ayarlarını kaldır
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm text-gray-600">
                            Ders ayarı yok: egzersiz kendi varsayılan ayarlarıyla
                            açılır.
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              update(row.key, {
                                config: defaultExerciseConfig(
                                  row.pathName,
                                  lesson.order,
                                  lessons,
                                ),
                              })
                            }
                            disabled={isPending}
                            className={`${button} h-9 border border-brand-tertiary-100 bg-white px-3 text-brand-primary-200 hover:bg-brand-tertiary-10`}
                          >
                            <MdAdd className="h-5 w-5" aria-hidden="true" />
                            Ayar ekle
                          </button>
                        </div>
                      )}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <div className="rounded-xl border border-brand-tertiary-100 bg-brand-tertiary-10 p-4">
        <label htmlFor={`${formId}-add-select`} className={labelClass}>
          Egzersiz ekle
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            id={`${formId}-add-select`}
            value={toAdd}
            onChange={(e) => setToAdd(e.target.value)}
            disabled={isPending}
            className={`${controlClass()} h-10`}
          >
            <option value="">Egzersiz seçin</option>
            {catalog.map((item) => (
              <option key={item.pathName} value={item.pathName}>
                {item.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={add}
            disabled={!toAdd || isPending}
            className={`${button} shrink-0 border border-brand-tertiary-100 bg-white text-brand-primary-200 hover:bg-brand-tertiary-10`}
          >
            <MdAdd className="h-5 w-5" aria-hidden="true" />
            Ekle
          </button>
        </div>
        <p className="mt-2 text-xs text-gray-500">
          Yeni egzersizin ayarları, aynı egzersizin önceki bir dersteki
          ayarlarından kopyalanır.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          <MdErrorOutline className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      ) : null}

      <div className="sticky bottom-0 -mb-5 flex flex-col-reverse gap-2 border-t border-brand-tertiary-50 bg-white py-4 sm:flex-row sm:items-center sm:justify-end">
        <p className="text-xs text-gray-500 sm:mr-auto">
          Değişiklikler yalnızca yeni eklenen öğrencilere uygulanır.
        </p>
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className={`${button} border border-brand-tertiary-100 bg-white text-brand-primary-200 hover:bg-brand-tertiary-10`}
        >
          İptal
        </button>
        <button
          type="submit"
          disabled={invalid || unchanged || isPending}
          className={`${button} bg-brand-secondary-300 text-white shadow-sm hover:bg-brand-secondary-200 sm:min-w-32`}
        >
          {isPending ? (
            <>
              <span aria-hidden="true">
                <Icon name="loading" className="h-5 w-5" />
              </span>
              Kaydediliyor
            </>
          ) : (
            "Kaydet"
          )}
        </button>
      </div>
    </form>
  );
}
