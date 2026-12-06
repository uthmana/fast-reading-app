"use client";

import { usePropState } from "../(utils)/hooks/usePropState";
import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import TableBuilder from "../(utils)/components/tableBuilder";
import FormBuilder from "../(utils)/components/formBuilder";
import { fetchData } from "../(utils)/lib/fetchData/fetchData";
import { useFormHandler } from "../(utils)/hooks/useFormHandler";
import { useRowDelete } from "../(utils)/hooks/useRowDelete";
import Popup from "../(utils)/components/popup/popup";
import { AuthDataTypes } from "../(utils)/lib/dataModel";

type Props = {
  authData: AuthDataTypes;
  users: any[];
};

export default function UserClient({ authData, users: initialUsers }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const regno = searchParams.get("regno");
  const [isLoading, setIsloading] = useState(false);
  const [users, setUsers] = usePropState(initialUsers);
  const [isShowPopUp, setIsShowPopUp] = useState(false);
  const { canView, canCreate, canEdit, canDelete } = authData;
  const {
    isSubmitting,
    resError,
    fieldErrors,
    resetError,
    handleFormSubmit,
  } = useFormHandler();
  const { deleteOne, deleteMany, isDeleting } = useRowDelete({
    apiPath: "/api/users",
    onDeleted: (ids) =>
      setUsers((prev: any) => prev.filter((row: any) => !ids.includes(row.id))),
  });
  const [data, setData] = useState({} as any);

  useEffect(() => {
    const handleRegno = async () => {
      if (regno) {
        try {
          setIsloading(true);
          const resData = await fetchData({
            apiPath: `/api/registration?id=${regno}`,
          });
          setData({ name: resData.name, email: resData.email, regno });
          setIsShowPopUp(true);
          setIsloading(false);
        } catch (error) {
          setIsloading(false);
          console.error(error);
        }
      }
    };
    handleRegno();
  }, [regno]);

  const handleAction = async (actionType: string, info: any) => {
    const currentUser = info?.row?.original;
    if (actionType === "add" || actionType === "edit") resetError();
    if (actionType === "bulkDelete") return deleteMany(info?.rows);
    if (actionType === "delete") return deleteOne(currentUser);

    if (actionType === "add") {
      setData({});
      setIsShowPopUp(true);
    }
    if (actionType === "edit") {
      // The user form only handles ADMIN/SUBSCRIBER; teachers are edited on
      // their own page so their role and subscriber aren't overwritten.
      if (currentUser?.role === "TEACHER") {
        router.push("/admin/teachers");
        return;
      }
      setData({
        ...currentUser,
        ...(currentUser?.subscriberId
          ? {
              credit: currentUser.Subscriber.credit,
              price: currentUser.Subscriber.price,
            }
          : {}),
        createdAt: new Date(currentUser.createdAt).toISOString().split("T")[0],
      });
      setIsShowPopUp(true);
    }
  };

  const handleFormResponse = (response: Response) => {
    if (response.ok) {
      setIsShowPopUp(false);
      // Drop ?regno so the registration popup doesn't open again, then
      // reload the server data (rows and the navbar credit).
      if (regno) router.replace("/admin/users");
      router.refresh();
    }
  };

  return (
    <div className="w-full">
      {canView ? (
        <TableBuilder
          exportFileName="kullanicilar.xlsx"
          tableData={users}
          columnKey="usersColumn"
          onAction={handleAction}
          onAdd={handleAction}
          isLoading={isLoading || isDeleting}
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
          title={data?.id ? "Kullanıcı Düzenle" : "Kullanıcı Ekle"}
        >
          <FormBuilder
            id={"user"}
            className="px-8"
            data={data}
            onSubmit={(values) =>
              handleFormSubmit({
                values,
                method: "POST",
                apiPath: "/api/users",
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
