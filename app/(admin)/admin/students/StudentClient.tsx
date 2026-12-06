"use client";

import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { usePropState } from "../(utils)/hooks/usePropState";
import TableBuilder from "../(utils)/components/tableBuilder";
import FormBuilder from "../(utils)/components/formBuilder";
import StudentResult from "../(utils)/components/studentResult/studentResult";
import { convertToISO8601 } from "../(utils)/helpers";
import { bulkDelete, fetchData } from "../(utils)/lib/fetchData/fetchData";
import { useFormHandler } from "../(utils)/hooks/useFormHandler";
import Popup from "../(utils)/components/popup/popup";
import Icon from "../(utils)/components/icons/Icon";
import { AuthDataTypes } from "../(utils)/lib/dataModel";

type Props = {
  authData: AuthDataTypes;
  studentsRawData: any[];
};

// One table row per student (user fields + the student's own columns).
const toRow = (dVal: any) => {
  const { user, ...rest } = dVal;
  const { id, ...userRest } = user;
  return {
    ...userRest,
    id: rest.id,
    name: userRest.name,
    studyGroup: rest.studyGroup,
    startDate: rest.startDate,
    endDate: rest.endDate,
    studentId: rest.id,
    class: rest.class?.name,
    active: userRest.active,
    progress: rest.progressPercent ?? 0,
    subscriberId: rest.subscriberId,
    subscriberName: rest.Subscriber?.users?.[0]?.name ?? "-",
  };
};

export default function StudentClient({ authData, studentsRawData }: Props) {
  const searchParams = useSearchParams();
  const classId = searchParams.get("classId");
  const regno = searchParams.get("regno");
  const editmodel = searchParams.get("editmodel");
  const router = useRouter();
  const [isLoading, setIsloading] = useState(false);
  const [isShowPopUp, setIsShowPopUp] = useState(false);
  const [isShowStudyResultPopUp, setIsShowStudyResultPopUp] = useState(false);
  const [studentResult, setStudentResult] = useState({} as any);
  const [loadingResult, setLoadingResult] = useState(false);
  const { canView, canCreate, canEdit, canDelete, userData } = authData;
  const { isSubmitting, resError, handleFormSubmit } = useFormHandler();

  const [data, setData] = useState({
    role: "STUDENT",
    active: true,
  } as any);

  // Table rows, filtered by ?classId (unless a student is being added to
  // that class). Derived from the server data, so router.refresh() updates it.
  const rows = useMemo(() => {
    const filtered =
      classId && !editmodel
        ? studentsRawData.filter((item) => item.classId === parseInt(classId))
        : studentsRawData;
    return filtered.map(toRow);
  }, [studentsRawData, classId, editmodel]);
  const [students, setStudents] = usePropState(rows);

  useEffect(() => {
    // Add a student to the class from the Sınıflar page.
    if (editmodel && classId) {
      setData({ classId, subscriberId: userData?.subscriberId });
      setIsShowPopUp(true);
    }

    // Register a student from an application.
    if (!regno) return;
    const loadRegistration = async () => {
      try {
        setIsloading(true);
        const resData = await fetchData({
          apiPath: `/api/registration?id=${regno}`,
        });
        setData({
          name: resData.name,
          email: resData.email,
          studyGroup: resData.studyGroup,
          regno,
        });
        setIsShowPopUp(true);
      } catch (error) {
        console.error(error);
      } finally {
        setIsloading(false);
      }
    };
    loadRegistration();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId, editmodel, regno]);

  const handleAction = async (actionType: string, info: any) => {
    const currentUser = info?.row?.original;
    if (actionType === "add") {
      setData({ subscriberId: userData && userData.subscriberId });
      setIsShowPopUp(true);
    }
    if (actionType === "edit") {
      const tempData = [...studentsRawData].find(
        (item) => item.id === currentUser.id,
      );

      const { user, Progress, ...rest } = tempData;
      const { id, ...restUser } = user;
      setData({
        ...restUser,
        ...rest,
        startDate: convertToISO8601(currentUser.startDate)?.split("T")?.[0],
        endDate: convertToISO8601(currentUser.endDate)?.split("T")?.[0],
        active: restUser.active,
      });
      setIsShowPopUp(true);
    }
    if (actionType === "bulkDelete") {
      const ids: number[] = (info?.rows ?? []).map((row: any) => row.id);
      if (!ids.length) return;
      if (!confirm(`${ids.length} kaydı silmek istediğine emin misin ?`))
        return;
      setIsloading(true);
      const { deleted, failed } = await bulkDelete("/api/students", ids);
      setStudents((prev: any) =>
        prev.filter((val: any) => !deleted.includes(val.id)),
      );
      setIsloading(false);
      if (failed.length) alert(`${failed.length} kayıt silinemedi.`);
      return;
    }
    if (actionType === "delete") {
      if (confirm("Silmek istediğini emin misin ?")) {
        try {
          setIsloading(true);
          const res = await fetch("/api/students", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: currentUser.id }),
          });

          if (res.ok) {
            await res.json();
            setStudents(
              [...students].filter((val: any) => val.id !== currentUser.id),
            );
            setIsloading(false);
          }
        } catch (error) {
          setIsloading(false);
          console.error(error);
          return;
        }
      }
    }
    if (actionType === "showStudyResult") {
      setLoadingResult(true);
      setIsShowStudyResultPopUp(true);
      const tempData = [...studentsRawData].find(
        (item) => item.id === currentUser.id,
      );

      // Attempts and the lesson summary load together when the popup opens.
      // If that fails, the charts show their empty states.
      let lessons = null;
      let attempts: any[] = [];
      try {
        const resData = await fetchData({
          apiPath: `/api/progressSummary?studentId=${currentUser.id}&attempts=true`,
        });
        lessons = resData?.lessons ?? null;
        attempts = resData?.attempts ?? [];
      } catch (error) {
        console.error(error);
      }

      setStudentResult({
        id: tempData?.id,
        name: tempData?.user?.name,
        attempts,
        lessons,
      });
      setLoadingResult(false);
    }
  };

  const handleFormResponse = (response: Response) => {
    if (response.ok) {
      setIsShowPopUp(false);
      // Drop ?classId/editmodel/regno so their popups don't open again,
      // then reload the server data (rows and the navbar credit).
      if (searchParams.toString()) router.replace("/admin/students");
      router.refresh();
    }
  };

  return (
    <div className="w-full">
      {canView ? (
        <TableBuilder
          isLoading={isLoading}
          tableData={students}
          columnKey={
            userData?.role === "ADMIN" ? "adminStudentColumn" : "studentColumn"
          }
          onAction={handleAction}
          onAdd={handleAction}
          additionalActions={[
            {
              action: "showStudyResult",
              actionName: "Eğitim Sonuçları",
              icon: "book",
            },
          ]}
          showAddButton={canCreate}
          showEditRow={canEdit}
          enableBulkDelete={canDelete}
          showDeleteRow={canDelete}
        />
      ) : null}
      {canCreate ? (
        <Popup
          show={isShowPopUp}
          onClose={() => setIsShowPopUp(false)}
          title={data?.id ? "Öğrenci Düzenle" : "Öğrenci Ekle"}
          subtitle={
            data?.id
              ? `${data?.name ?? ""} · ${data?.username ?? ""}`
              : "Zorunlu alanlar * ile işaretlidir."
          }
        >
          <FormBuilder
            id={userData?.role !== "ADMIN" ? "student" : "registerStudent"}
            className="px-8 overflow-y-auto"
            data={data}
            onSubmit={(values) =>
              handleFormSubmit({
                values,
                method: "POST",
                apiPath: "/api/students",
                callback: (res: Response) => handleFormResponse(res),
              })
            }
            isSubmitting={isSubmitting}
            resError={resError}
            submitBtnProps={{
              text: "Kaydet",
              type: "submit",
            }}
          />
        </Popup>
      ) : null}
      <Popup
        show={isShowStudyResultPopUp}
        onClose={() => setIsShowStudyResultPopUp(false)}
        title={studentResult?.name}
        size="xl"
      >
        {loadingResult ? (
          <div className="w-full min-h-[400px] flex justify-center items-center">
            <Icon name="loading" className="h-10 w-10 text-brand-primary-100" />
          </div>
        ) : (
          <StudentResult key={studentResult.id} data={studentResult} />
        )}
      </Popup>
    </div>
  );
}
