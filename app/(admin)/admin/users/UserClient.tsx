"use client";

import { usePropState } from "../(utils)/hooks/usePropState";
import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import TableBuilder from "../(utils)/components/tableBuilder";
import FormBuilder from "../(utils)/components/formBuilder";
import { bulkDelete, fetchData } from "../(utils)/lib/fetchData/fetchData";
import { useFormHandler } from "../(utils)/hooks/useFormHandler";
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
  const { isSubmitting, resError, handleFormSubmit } = useFormHandler();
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
    if (actionType === "bulkDelete") {
      const ids: number[] = (info?.rows ?? []).map((row: any) => row.id);
      if (!ids.length) return;
      if (!confirm(`${ids.length} kaydı silmek istediğine emin misin ?`)) return;
      setIsloading(true);
      const { deleted, failed } = await bulkDelete("/api/users", ids);
      setUsers((prev: any) =>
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
            apiPath: "/api/users",
            method: "DELETE",
            payload: { id: currentUser.id },
          });

          if (res) {
            setUsers(
              [...users].filter((val: any) => val.id !== currentUser.id),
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
          tableData={users}
          columnKey="usersColumn"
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
          title="Kullanıcı Ekle"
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
