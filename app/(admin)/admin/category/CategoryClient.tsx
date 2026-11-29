"use client";
import { bulkDelete } from "../(utils)/lib/fetchData/fetchData";

import React, { useState } from "react";
import { AuthDataTypes, CategoryTypes } from "../(utils)/lib/dataModel";
import TableBuilder from "../(utils)/components/tableBuilder";
import FormBuilder from "../(utils)/components/formBuilder";
import { useFormHandler } from "../(utils)/hooks/useFormHandler";
import Popup from "../(utils)/components/popup/popup";

type Props = {
  categories: CategoryTypes[];
  authData: AuthDataTypes;
};

export default function page({ categories: categoryData, authData }: Props) {
  const [isLoading, setIsloading] = useState(false);
  const [categories, setCategories] = useState(categoryData);
  const [isShowPopUp, setIsShowPopUp] = useState(false);
  const { canView, canCreate, canEdit, canDelete, userData } = authData;
  const { isSubmitting, resError, handleFormSubmit } = useFormHandler();
  const [data, setData] = useState({
    title: "",
    description: "",
    subscriberId: userData?.subscriberId || "",
  } as any);

  const handleAction = async (actionType: string, info: any) => {
    const currentUser = info?.row?.original;
    if (actionType === "add") {
      setData({
        title: "",
        description: "",
        subscriberId: userData?.subscriberId || "",
      });
      setIsShowPopUp(true);
    }
    if (actionType === "edit") {
      const studyGroups = currentUser?.studyGroups?.map(
        (item: { id: number; studyGroup: string; articleId: number }) => {
          return item.studyGroup;
        },
      );
      setData({
        ...currentUser,
        studyGroups,
      });
      setIsShowPopUp(true);
    }
    if (actionType === "bulkDelete") {
      const ids: number[] = (info?.rows ?? []).map((row: any) => row.id);
      if (!ids.length) return;
      if (!confirm(`${ids.length} kaydı silmek istediğine emin misin ?`)) return;
      setIsloading(true);
      const { deleted, failed } = await bulkDelete("/api/category", ids);
      setCategories((prev: any) =>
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
          const res = await fetch("/api/category", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: currentUser.id }),
          });

          if (res.ok) {
            await res.json();
            setCategories(
              [...categories].filter((val: any) => val.id !== currentUser.id),
            );
            setIsloading(false);
          }

          if (!res.ok) {
            const errorData = await res.json();
            console.error(errorData.error || "Silme işlemi başarısız");
            alert(`${errorData.error || "Silme işlemi başarısız"}`);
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
      if (typeof window !== "undefined") {
        window.location.href = "/admin/category";
      }
    }
  };

  return (
    <div className="w-full">
      {canView ? (
        <TableBuilder
          key={isLoading}
          tableData={categories}
          columnKey={
            userData?.role === "ADMIN"
              ? "adminCategoryColumn"
              : "categoryColumn"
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
          title="Kategori Ekle"
          bodyClass="flex flex-col gap-3 pb-6 pt-0 !max-w-[700px] !w-[90%] max-h-[80%]"
          overlayClass="z-10"
          titleClass="border-b-2 border-blue-400 pt-6 pb-2 px-8 bg-[#f5f5f5]"
        >
          <FormBuilder
            id={"category"}
            className="px-8"
            data={data}
            onSubmit={(values) =>
              handleFormSubmit({
                values,
                method: "POST",
                apiPath: "/api/category",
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
