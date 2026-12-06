"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { usePropState } from "../(utils)/hooks/usePropState";
import { useFormHandler } from "../(utils)/hooks/useFormHandler";
import { AuthDataTypes, TeacherTypes } from "../(utils)/lib/dataModel";
import TableBuilder from "../(utils)/components/tableBuilder";
import FormBuilder from "../(utils)/components/formBuilder";
import Popup from "../(utils)/components/popup/popup";
import { bulkDelete, fetchData } from "../(utils)/lib/fetchData/fetchData";

type Props = {
  teachers: TeacherTypes[];
  authData: AuthDataTypes;
};

const formartTeacherData = (allTeachers: TeacherTypes[]) => {
  return allTeachers?.map((item: any) => {
    const { user, ...rest } = item;
    return {
      ...rest,
      name: user.name,
      subscriberName: item.subscriber?.users?.[0]?.name ?? "-",
    };
  });
};

export default function TeacherClient({ teachers: allTeachers, authData }: Props) {
  const router = useRouter();
  const [isLoading, setIsloading] = useState(false);
  const rows = useMemo(
    () => formartTeacherData(allTeachers) ?? [],
    [allTeachers],
  );
  const [teachers, setTeachers] = usePropState(rows);
  const teachersRaw: any[] = allTeachers ?? [];
  const [isShowPopUp, setIsShowPopUp] = useState(false);
  const { canView, canCreate, canEdit, canDelete, userData } = authData;
  const { isSubmitting, resError, handleFormSubmit } = useFormHandler();
  const [data, setData] = useState({} as any);

  const handleAction = async (actionType: string, info: any) => {
    const currentUser = info?.row?.original;

    if (actionType === "add") {
      setData({ subscriberId: userData?.subscriberId });
      setIsShowPopUp(true);
    }
    if (actionType === "edit") {
      const tempData = [...teachersRaw].find(
        (item: any) => item.id === currentUser.id,
      );
      const { id, active, ...rest } = tempData?.user;
      setData({
        ...rest,
        ...currentUser,
      });
      setIsShowPopUp(true);
    }
    if (actionType === "bulkDelete") {
      const ids: number[] = (info?.rows ?? []).map((row: any) => row.id);
      if (!ids.length) return;
      if (!confirm(`${ids.length} kaydı silmek istediğine emin misin ?`)) return;
      setIsloading(true);
      const { deleted, failed } = await bulkDelete("/api/teachers", ids);
      setTeachers((prev: any) =>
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

          const res = await fetchData({
            apiPath: "/api/teachers",
            method: "DELETE",
            payload: { id: currentUser.id },
          });
          setTeachers(
            [...teachers].filter((val: any) => val.id !== currentUser.id),
          );
          setIsloading(false);
        } catch (error) {
          setIsloading(false);
          console.error(error);
          return;
        }
      }
    }
  };

  const handleFormResponse = (response: Response) => {
    if (response.ok) {
      // Reload the server data (rows and the navbar credit) in place.
      setIsShowPopUp(false);
      router.refresh();
    }
  };

  return (
    <div className="w-full">
      {canView ? (
        <TableBuilder
          tableData={teachers}
          columnKey={
            userData?.role === "ADMIN" ? "adminTeacherColumn" : "teacherColumn"
          }
          onAction={handleAction}
          onAdd={handleAction}
          isLoading={isLoading}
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
          title="Öğretmen Ekle"
        >
          <FormBuilder
            id={userData?.role !== "ADMIN" ? "teacher" : "registerTeacher"}
            data={data}
            className="px-8 overflow-y-auto"
            onSubmit={(values) =>
              handleFormSubmit({
                values,
                method: "POST",
                apiPath: "/api/teachers",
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
    </div>
  );
}
