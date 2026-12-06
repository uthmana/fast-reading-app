"use client";

import { useRouter } from "next/navigation";
import { usePropState } from "../(utils)/hooks/usePropState";
import React, { useCallback, useRef, useState } from "react";
import { ArticleTypes, AuthDataTypes } from "../(utils)/lib/dataModel";
import TableBuilder from "../(utils)/components/tableBuilder";
import FormBuilder from "../(utils)/components/formBuilder";
import { bulkDelete, fetchData } from "../(utils)/lib/fetchData/fetchData";
import Popup from "../(utils)/components/popup/popup";
import { useFormHandler } from "../(utils)/hooks/useFormHandler";
import ArticleTestEditor from "./articleTest/ArticleTestEditor";
import { TestQuestion } from "./articleTest/types";

type Props = {
  authData: AuthDataTypes;
  articles: ArticleTypes[];
};

export default function ArticlesClient({
  authData,
  articles: allArticle,
}: Props) {
  const router = useRouter();
  const [isLoading, setIsloading] = useState(false);
  const [articles, setArticles] = usePropState(allArticle);
  const [isShowPopUp, setIsShowPopUp] = useState(false);
  const { isSubmitting, resError, handleFormSubmit } = useFormHandler();
  const [data, setData] = useState({} as any);
  const { canView, canCreate, canEdit, canDelete, userData } = authData;

  const [isShowQuizPopUp, setIsShowQuizPopUp] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState({} as any);
  const quizDirtyRef = useRef(false);
  const setQuizDirty = useCallback((dirty: boolean) => {
    quizDirtyRef.current = dirty;
  }, []);

  const closeQuizPopup = () => {
    if (
      quizDirtyRef.current &&
      !confirm("Kaydedilmemiş değişiklikler silinsin mi?")
    )
      return;
    quizDirtyRef.current = false;
    setIsShowQuizPopUp(false);
  };

  const handleQuizSaved = (tests: TestQuestion[]) => {
    setArticles((prev: any) =>
      prev.map((article: any) =>
        article.id === selectedArticle.id
          ? { ...article, tests, hasQuestion: tests.length > 0 }
          : article,
      ),
    );
    quizDirtyRef.current = false;
    setIsShowQuizPopUp(false);
  };

  const handleAction = async (actionType: string, info: any) => {
    const currentArticle = info?.row?.original;
    setSelectedArticle(currentArticle);

    if (actionType === "add") {
      setData({
        subscriberId: userData?.subscriberId || "",
      });
      setIsShowPopUp(true);
    }
    if (actionType === "edit") {
      const studyGroups = currentArticle?.studyGroups?.map(
        (item: { id: number; studyGroup: string; articleId: number }) => {
          return item.studyGroup;
        },
      );
      setData({
        ...currentArticle,
        studyGroups: studyGroups,
      });
      setIsShowPopUp(true);
    }
    if (actionType === "bulkDelete") {
      const ids: number[] = (info?.rows ?? []).map((row: any) => row.id);
      if (!ids.length) return;
      if (!confirm(`${ids.length} kaydı silmek istediğine emin misin ?`)) return;
      setIsloading(true);
      const { deleted, failed } = await bulkDelete("/api/articles", ids);
      setArticles((prev: any) =>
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
          await fetchData({
            apiPath: "/api/articles",
            method: "DELETE",
            payload: { id: currentArticle.id },
          });
          setArticles(
            [...articles].filter((val: any) => val.id !== currentArticle.id),
          );
          setIsloading(false);
        } catch (error) {
          setIsloading(false);
          console.error(error);
          return;
        }
      }
    }
    if (actionType === "quiz") {
      setIsShowQuizPopUp(true);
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
          tableData={articles}
          columnKey={
            userData?.role === "ADMIN"
              ? "adminArticlesColumn"
              : "articlesColumn"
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
        <>
          <Popup
            key="articlepopup"
            show={isShowPopUp}
            onClose={() => setIsShowPopUp(false)}
            title="Okuma Metin Ekle"
          >
            <FormBuilder
              key={"article"}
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
          </Popup>

          <Popup
            key="quizpopup"
            show={isShowQuizPopUp}
            onClose={closeQuizPopup}
            size="lg"
            title="Test Soruları"
            subtitle={selectedArticle?.title}
          >
            <ArticleTestEditor
              article={selectedArticle}
              onSaved={handleQuizSaved}
              onCancel={closeQuizPopup}
              onDirtyChange={setQuizDirty}
            />
          </Popup>
        </>
      ) : null}
    </div>
  );
}
