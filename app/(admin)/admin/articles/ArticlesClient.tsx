"use client";

import React, { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AuthDataTypes } from "../(utils)/lib/dataModel";
import type { ListParams } from "../(utils)/lib/listParams";
import TableBuilder, {
  type ServerTable,
} from "../(utils)/components/tableBuilder";
import FormBuilder from "../(utils)/components/formBuilder";
import Popup from "../(utils)/components/popup/popup";
import Icon from "../(utils)/components/icons/Icon";
import {
  apiErrorMessage,
  fetchData,
} from "../(utils)/lib/fetchData/fetchData";
import { useFormHandler } from "../(utils)/hooks/useFormHandler";
import { useRowDelete } from "../(utils)/hooks/useRowDelete";
import { usePropState } from "../(utils)/hooks/usePropState";
import { useListQuery } from "../(utils)/hooks/useListQuery";
import { useConfirm } from "../(utils)/providers/confirmProvider";
import ArticleTestEditor from "./articleTest/ArticleTestEditor";
import { TestQuestion } from "./articleTest/types";
import { exportArticles } from "./actions";

type Props = {
  authData: AuthDataTypes;
  /** One page of articles, without their text (see `getArticles`). */
  articles: { rows: any[]; total: number };
  query: ListParams;
  sortable: readonly string[];
};

function PopupSpinner() {
  return (
    <div className="flex min-h-[300px] w-full items-center justify-center">
      <Icon name="loading" className="h-10 w-10 text-brand-primary-100" />
      <span className="sr-only">Yükleniyor</span>
    </div>
  );
}

export default function ArticlesClient({
  authData,
  articles: { rows, total },
  query,
  sortable,
}: Props) {
  const router = useRouter();
  const { confirm, notify } = useConfirm();
  const { onChange, isPending } = useListQuery();
  const [articles, setArticles] = usePropState(rows);
  const [isShowPopUp, setIsShowPopUp] = useState(false);
  const { isSubmitting, resError, resetError, handleFormSubmit } =
    useFormHandler();
  const { deleteOne, deleteMany, isDeleting } = useRowDelete({
    apiPath: "/api/articles",
    // Drop the rows at once, then reload the page for the new total.
    onDeleted: (ids) => {
      setArticles((prev: any) =>
        prev.filter((row: any) => !ids.includes(row.id)),
      );
      router.refresh();
    },
  });
  const [data, setData] = useState({} as any);
  const { canView, canCreate, canEdit, canDelete, userData } = authData;

  const [isShowQuizPopUp, setIsShowQuizPopUp] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState({} as any);
  // The list has no text or questions: they load when a popup opens.
  const [loadingArticle, setLoadingArticle] = useState(false);
  const quizDirtyRef = useRef(false);
  const setQuizDirty = useCallback((dirty: boolean) => {
    quizDirtyRef.current = dirty;
  }, []);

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
      exportArticles({ q: query.q, sort: query.sort ?? "", dir: query.dir }),
  };

  const closeQuizPopup = async () => {
    if (
      quizDirtyRef.current &&
      !(await confirm({
        title: "Değişiklikler kaydedilmedi",
        message: "Kaydedilmemiş değişiklikler silinsin mi?",
        confirmText: "Çık",
        cancelText: "Düzenlemeye dön",
        tone: "danger",
      }))
    )
      return;
    quizDirtyRef.current = false;
    setIsShowQuizPopUp(false);
  };

  const handleQuizSaved = (tests: TestQuestion[]) => {
    setArticles((prev: any) =>
      prev.map((article: any) =>
        article.id === selectedArticle.id
          ? { ...article, hasQuestion: tests.length > 0 }
          : article,
      ),
    );
    quizDirtyRef.current = false;
    setIsShowQuizPopUp(false);
  };

  /** The row merged with its full record (text, questions). */
  const loadFullArticle = async (row: any) => {
    setLoadingArticle(true);
    try {
      const full = await fetchData({ apiPath: `/api/articles?id=${row.id}` });
      return { ...row, ...full };
    } catch (error) {
      console.error(error);
      notify({
        title: "Metin yüklenemedi",
        message: apiErrorMessage(
          error,
          "Metin yüklenemedi. Lütfen tekrar deneyin.",
        ),
      });
      return null;
    } finally {
      setLoadingArticle(false);
    }
  };

  const handleAction = async (actionType: string, info: any) => {
    const current = info?.row?.original;
    if (actionType === "bulkDelete") return deleteMany(info?.rows);
    if (actionType === "delete") return deleteOne(current);

    if (actionType === "add") {
      resetError();
      setData({
        subscriberId: userData?.subscriberId || "",
      });
      setIsShowPopUp(true);
    }
    if (actionType === "edit") {
      resetError();
      setData({});
      setIsShowPopUp(true);
      const full = await loadFullArticle(current);
      if (!full) return setIsShowPopUp(false);
      setData({
        ...full,
        studyGroups: (current.studyGroups ?? []).map(
          (item: { studyGroup: string }) => item.studyGroup,
        ),
      });
    }
    if (actionType === "quiz") {
      setSelectedArticle(current);
      setIsShowQuizPopUp(true);
      const full = await loadFullArticle(current);
      if (!full) return setIsShowQuizPopUp(false);
      setSelectedArticle(full);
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
          tableData={articles}
          server={server}
          exportFileName="metinler.xlsx"
          columnKey={
            userData?.role === "ADMIN"
              ? "adminArticlesColumn"
              : "articlesColumn"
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
        <>
          <Popup
            key="articlepopup"
            show={isShowPopUp}
            onClose={() => setIsShowPopUp(false)}
            title={data?.id ? "Okuma Metni Düzenle" : "Okuma Metni Ekle"}
            subtitle={data?.id ? data?.title : undefined}
          >
            {loadingArticle ? (
              <PopupSpinner />
            ) : (
              <FormBuilder
                // Remount when the loaded record arrives.
                key={data?.id ?? "new"}
                className="px-8"
                id={"article"}
                data={data}
                onSubmit={(values) => {
                  handleFormSubmit({
                    values,
                    method: "POST",
                    apiPath: "/api/articles",
                    callback: (res: Response) => handleFormResponse(res),
                  });
                }}
                isSubmitting={isSubmitting}
                resError={resError}
                submitBtnProps={{
                  text: "Kaydet",
                  type: "submit",
                }}
              />
            )}
          </Popup>

          <Popup
            key="quizpopup"
            show={isShowQuizPopUp}
            onClose={closeQuizPopup}
            size="lg"
            title="Test Soruları"
            subtitle={selectedArticle?.title}
          >
            {loadingArticle ? (
              <PopupSpinner />
            ) : (
              <ArticleTestEditor
                key={selectedArticle?.id}
                article={selectedArticle}
                onSaved={handleQuizSaved}
                onCancel={closeQuizPopup}
                onDirtyChange={setQuizDirty}
              />
            )}
          </Popup>
        </>
      ) : null}
    </div>
  );
}
