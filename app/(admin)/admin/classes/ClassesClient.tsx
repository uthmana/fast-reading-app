"use client";

import { usePropState } from "../(utils)/hooks/usePropState";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { AuthDataTypes, ClassesTypes } from "../(utils)/lib/dataModel";
import TableBuilder from "../(utils)/components/tableBuilder";
import FormBuilder from "../(utils)/components/formBuilder";
import { useFormHandler } from "../(utils)/hooks/useFormHandler";
import { useRowDelete } from "../(utils)/hooks/useRowDelete";
import Popup from "../(utils)/components/popup/popup";

type Props = {
  classes: ClassesTypes[];
  authData: AuthDataTypes;
};

export default function ClassesClient({
  classes: classesData,
  authData,
}: Props) {
  const router = useRouter();
  const [classes, setClasses] = usePropState(classesData);
  const [isShowPopUp, setIsShowPopUp] = useState(false);
  const { canView, canCreate, canEdit, canDelete, userData } = authData;
  const { isSubmitting, resError, resetError, handleFormSubmit } =
    useFormHandler();
  const { deleteOne, deleteMany, isDeleting } = useRowDelete({
    apiPath: "/api/classes",
    onDeleted: (ids) =>
      setClasses((prev: any) => prev.filter((row: any) => !ids.includes(row.id))),
  });
  const [data, setData] = useState({
    role: "ADMIN",
    active: true,
  } as any);

  const handleAction = async (actionType: string, info: any) => {
    const currentUser = info?.row?.original;
    if (actionType === "add" || actionType === "edit") resetError();
    if (actionType === "bulkDelete") return deleteMany(info?.rows);
    if (actionType === "delete") return deleteOne(currentUser);

    if (actionType === "add") {
      setData({
        subscriberId: userData?.subscriberId,
      });
      setIsShowPopUp(true);
    }
    if (actionType === "edit") {
      setData({
        ...currentUser,
        createdAt: new Date(currentUser.createdAt).toISOString().split("T")[0],
      });
      setIsShowPopUp(true);
    }
    if (actionType === "addStudentToClass") {
      router.push(`/admin/students?classId=${currentUser.id}&editmodel=true`);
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
          exportFileName="siniflar.xlsx"
          tableData={classes}
          columnKey={
            userData?.role === "ADMIN" ? "adminClassColumn" : "classColumn"
          }
          onAction={handleAction}
          onAdd={handleAction}
          additionalActions={[
            {
              action: "addStudentToClass",
              actionName: "Sınıfa Öğrenci Ekle",
              icon: "addUser",
            },
          ]}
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
          title={data?.id ? "Sınıf Düzenle" : "Sınıf Ekle"}
        >
          <FormBuilder
            id={userData?.role !== "ADMIN" ? "classes" : "registerClasses"}
            className="px-8"
            data={data}
            onSubmit={(values) =>
              handleFormSubmit({
                values,
                method: "POST",
                apiPath: "/api/classes",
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
