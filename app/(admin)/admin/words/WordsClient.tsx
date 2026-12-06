"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthDataTypes } from "../(utils)/lib/dataModel";
import type { ListParams } from "../(utils)/lib/listParams";
import TableBuilder, {
  type ServerTable,
} from "../(utils)/components/tableBuilder";
import FormBuilder from "../(utils)/components/formBuilder";
import Popup from "../(utils)/components/popup/popup";
import { useFormHandler } from "../(utils)/hooks/useFormHandler";
import { useRowDelete } from "../(utils)/hooks/useRowDelete";
import { usePropState } from "../(utils)/hooks/usePropState";
import { useListQuery } from "../(utils)/hooks/useListQuery";
import { exportWords } from "./actions";

type Props = {
  authData: AuthDataTypes;
  /** One page of words (see `getWords`). */
  words: { rows: any[]; total: number };
  query: ListParams;
  sortable: readonly string[];
};

export default function WordsClient({
  words: { rows, total },
  query,
  sortable,
  authData,
}: Props) {
  const router = useRouter();
  const { onChange, isPending } = useListQuery();
  const [words, setWords] = usePropState(rows);
  const [isShowPopUp, setIsShowPopUp] = useState(false);
  const { canView, canCreate, canEdit, canDelete, userData } = authData;
  const { isSubmitting, resError, resetError, handleFormSubmit } =
    useFormHandler();
  const { deleteOne, deleteMany, isDeleting } = useRowDelete({
    apiPath: "/api/words",
    // Drop the rows at once, then reload the page for the new total.
    onDeleted: (ids) => {
      setWords((prev: any) => prev.filter((row: any) => !ids.includes(row.id)));
      router.refresh();
    },
  });
  const [data, setData] = useState({} as any);

  const server: ServerTable = {
    total,
    pageIndex: query.page - 1,
    pageSize: query.size,
    sort: query.sort,
    dir: query.sort ? query.dir : null,
    search: query.q,
    sortable,
    isPending,
    onChange,
    loadAllRows: () =>
      exportWords({ q: query.q, sort: query.sort ?? "", dir: query.dir }),
  };

  const handleAction = async (actionType: string, info: any) => {
    const current = info?.row?.original;
    if (actionType === "bulkDelete") return deleteMany(info?.rows);
    if (actionType === "delete") return deleteOne(current);

    if (actionType === "add") {
      resetError();
      setData({
        word: "",
        similarWord: "",
        subscriberId: userData?.subscriberId || "",
      });
      setIsShowPopUp(true);
    }
    if (actionType === "edit") {
      resetError();
      setData({
        ...current,
        studyGroups: (current.studyGroups ?? []).map(
          (item: { group: string }) => item.group,
        ),
      });
      setIsShowPopUp(true);
    }
  };

  const handleFormResponse = (response: Response) => {
    if (response.ok) {
      // Reload the server data in place.
      setIsShowPopUp(false);
      router.refresh();
    }
  };

  return (
    <div className="w-full">
      {canView ? (
        <TableBuilder
          tableData={words}
          server={server}
          exportFileName="kelimeler.xlsx"
          columnKey={
            userData?.role === "ADMIN" ? "adminWordsColumn" : "allWordsColumn"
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
          title={data?.id ? "Kelime Düzenle" : "Kelime Ekle"}
        >
          <FormBuilder
            id={"allWords"}
            className="px-8"
            data={data}
            onSubmit={(values) =>
              handleFormSubmit({
                values,
                method: "POST",
                apiPath: "/api/words",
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
