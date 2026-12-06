"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { usePropState } from "../(utils)/hooks/usePropState";
import { useFormHandler } from "../(utils)/hooks/useFormHandler";
import { useRowDelete } from "../(utils)/hooks/useRowDelete";
import { AuthDataTypes, TeacherTypes } from "../(utils)/lib/dataModel";
import TableBuilder from "../(utils)/components/tableBuilder";
import FormBuilder from "../(utils)/components/formBuilder";
import Popup from "../(utils)/components/popup/popup";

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
  const rows = useMemo(
    () => formartTeacherData(allTeachers) ?? [],
    [allTeachers],
  );
  const [teachers, setTeachers] = usePropState(rows);
  const teachersRaw: any[] = allTeachers ?? [];
  const [isShowPopUp, setIsShowPopUp] = useState(false);
  const { canView, canCreate, canEdit, canDelete, userData } = authData;
  const {
    isSubmitting,
    resError,
    fieldErrors,
    resetError,
    handleFormSubmit,
  } = useFormHandler();
  const { deleteOne, deleteMany, isDeleting } = useRowDelete({
    apiPath: "/api/teachers",
    onDeleted: (ids) =>
      setTeachers((prev: any) => prev.filter((row: any) => !ids.includes(row.id))),
  });
  const [data, setData] = useState({} as any);

  const handleAction = async (actionType: string, info: any) => {
    const currentUser = info?.row?.original;
    if (actionType === "add" || actionType === "edit") resetError();
    if (actionType === "bulkDelete") return deleteMany(info?.rows);
    if (actionType === "delete") return deleteOne(currentUser);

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
          exportFileName="ogretmenler.xlsx"
          tableData={teachers}
          columnKey={
            userData?.role === "ADMIN" ? "adminTeacherColumn" : "teacherColumn"
          }
          onAction={handleAction}
          onAdd={handleAction}
          isLoading={isDeleting}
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
          title={data?.id ? "Öğretmen Düzenle" : "Öğretmen Ekle"}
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
            fieldErrors={fieldErrors}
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
