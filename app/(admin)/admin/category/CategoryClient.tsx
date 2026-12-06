"use client";
import { useRouter } from "next/navigation";
import { usePropState } from "../(utils)/hooks/usePropState";

import React, { useState } from "react";
import { AuthDataTypes, CategoryTypes } from "../(utils)/lib/dataModel";
import TableBuilder from "../(utils)/components/tableBuilder";
import FormBuilder from "../(utils)/components/formBuilder";
import { useFormHandler } from "../(utils)/hooks/useFormHandler";
import { useRowDelete } from "../(utils)/hooks/useRowDelete";
import Popup from "../(utils)/components/popup/popup";

type Props = {
  categories: CategoryTypes[];
  authData: AuthDataTypes;
};

export default function CategoryClient({ categories: categoryData, authData }: Props) {
  const router = useRouter();
  const [categories, setCategories] = usePropState(categoryData);
  const [isShowPopUp, setIsShowPopUp] = useState(false);
  const { canView, canCreate, canEdit, canDelete, userData } = authData;
  const { isSubmitting, resError, resetError, handleFormSubmit } =
    useFormHandler();
  const { deleteOne, deleteMany, isDeleting } = useRowDelete({
    apiPath: "/api/category",
    onDeleted: (ids) =>
      setCategories((prev: any) => prev.filter((row: any) => !ids.includes(row.id))),
  });
  const [data, setData] = useState({
    title: "",
    description: "",
    subscriberId: userData?.subscriberId || "",
  } as any);

  const handleAction = async (actionType: string, info: any) => {
    const currentUser = info?.row?.original;
    if (actionType === "add" || actionType === "edit") resetError();
    if (actionType === "bulkDelete") return deleteMany(info?.rows);
    if (actionType === "delete") return deleteOne(currentUser);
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
          exportFileName="kategoriler.xlsx"
          tableData={categories}
          columnKey={
            userData?.role === "ADMIN"
              ? "adminCategoryColumn"
              : "categoryColumn"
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
          title={data?.id ? "Kategori Düzenle" : "Kategori Ekle"}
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
