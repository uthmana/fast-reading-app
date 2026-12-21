"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MdErrorOutline, MdInfoOutline } from "react-icons/md";
import { AuthDataTypes } from "../../(utils)/lib/dataModel";
import type { LessonCatalogItem } from "../../(utils)/lib/dataRequest";
import {
  isTestExercise,
  type LessonConfigEntry,
} from "../../(utils)/constants/lessonConfig";
import TableBuilder from "../../(utils)/components/tableBuilder";
import Popup from "../../(utils)/components/popup/popup";
import LessonForm from "./LessonForm";

export type DefaultLesson = {
  id: number;
  title: string;
  description: string | null;
  order: number;
  isLocked: boolean;
  LessonExercise: {
    id: number;
    title: string | null;
    pathName: string;
    minDuration: number;
    config: LessonConfigEntry[] | null;
  }[];
};

type Props = {
  lessons: DefaultLesson[];
  catalog: LessonCatalogItem[];
  authData: AuthDataTypes;
};

export default function LessonsClient({ lessons, catalog, authData }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState<DefaultLesson | null>(null);
  const { canView, canEdit } = authData;

  const rows = useMemo(
    () =>
      lessons.map((lesson) => ({
        ...lesson,
        exerciseCount: lesson.LessonExercise.length,
        // Tests have no minimum time: they end when the test is saved.
        totalMinutes: Math.round(
          lesson.LessonExercise.filter(
            (e) => !isTestExercise(e.pathName),
          ).reduce((sum, e) => sum + e.minDuration, 0) / 60,
        ),
      })),
    [lessons],
  );

  const handleAction = (actionType: string, info: any) => {
    if (actionType === "edit" && canEdit) setEditing(info?.row?.original);
  };

  if (!canView) return null;

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <p className="flex items-start gap-2 rounded-xl border border-brand-tertiary-100 bg-brand-tertiary-10 px-4 py-3 text-sm text-brand-primary-200">
        <MdInfoOutline
          className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary-100"
          aria-hidden="true"
        />
        <span>
          Bunlar kursun varsayılan dersleridir. Değişiklikler yalnızca bundan
          sonra eklenen öğrencilere uygulanır; mevcut öğrencilerin dersleri ve
          ilerlemesi değişmez.
        </span>
      </p>

      {lessons.length === 0 ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <MdErrorOutline className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>
            Veritabanında eksiksiz bir varsayılan ders seti bulunamadı, bu
            yüzden dersler burada düzenlenemez. Yeni öğrenciler kodda tanımlı
            40 dersi alır. Varsayılan dersleri oluşturmak için seed komutunu
            çalıştırın.
          </span>
        </p>
      ) : null}

      <TableBuilder
        exportFileName="dersler.xlsx"
        tableData={rows}
        columnKey="lessonsColumn"
        onAction={handleAction}
        showAddButton={false}
        showEditColumn={canEdit}
        showEditRow={canEdit}
        showDeleteRow={false}
        enableBulkDelete={false}
      />

      {canEdit ? (
        <Popup
          show={!!editing}
          onClose={() => setEditing(null)}
          size="xl"
          title={editing ? `${editing.order}. Ders` : ""}
          subtitle={editing?.title}
        >
          {editing ? (
            <LessonForm
              lesson={editing}
              lessons={lessons}
              catalog={catalog}
              onCancel={() => setEditing(null)}
              onSaved={() => {
                setEditing(null);
                router.refresh();
              }}
            />
          ) : null}
        </Popup>
      ) : null}
    </div>
  );
}
