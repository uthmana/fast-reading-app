import { useCallback, useState } from "react";
import {
  apiErrorMessage,
  bulkDelete,
  fetchData,
} from "../lib/fetchData/fetchData";
import { useConfirm } from "../providers/confirmProvider";

const DELETE_FAILED = "Silme işlemi başarısız. Lütfen tekrar deneyin.";
const NO_UNDO = "Bu işlem geri alınamaz.";

type Row = {
  id: number;
  name?: string;
  title?: string;
  word?: string;
  username?: string;
};

/** What to call the row in the question, e.g. its name or title. */
const rowLabel = (row: Row) =>
  [row.name, row.title, row.word, row.username].find(
    (v) => typeof v === "string" && v.trim(),
  );

/**
 * Delete and bulk delete for an admin list page: asks in the admin popup,
 * calls the resource's DELETE route (which checks ownership), reports
 * failures with the API's message, and always clears the loading state.
 * `onDeleted` gets the ids that were really deleted.
 */
export function useRowDelete({
  apiPath,
  onDeleted,
}: {
  apiPath: string;
  onDeleted: (ids: number[]) => void;
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const { confirm, notify } = useConfirm();

  const deleteOne = useCallback(
    async (row: Row | undefined) => {
      if (!row) return;
      const label = rowLabel(row);
      const ok = await confirm({
        title: "Kaydı sil",
        message: label
          ? `“${label}” silinsin mi? ${NO_UNDO}`
          : `Bu kayıt silinsin mi? ${NO_UNDO}`,
        confirmText: "Sil",
        tone: "danger",
      });
      if (!ok) return;
      setIsDeleting(true);
      try {
        await fetchData({ apiPath, method: "DELETE", payload: { id: row.id } });
        onDeleted([row.id]);
      } catch (error) {
        console.error(error);
        notify({
          title: "Silinemedi",
          message: apiErrorMessage(error, DELETE_FAILED),
        });
      } finally {
        setIsDeleting(false);
      }
    },
    [apiPath, onDeleted, confirm, notify],
  );

  const deleteMany = useCallback(
    async (rows: Row[] | undefined) => {
      const ids = (rows ?? []).map((row) => row.id);
      if (!ids.length) return;
      const ok = await confirm({
        title: "Kayıtları sil",
        message: `${ids.length} kayıt silinsin mi? ${NO_UNDO}`,
        confirmText: `${ids.length} kaydı sil`,
        tone: "danger",
      });
      if (!ok) return;
      setIsDeleting(true);
      try {
        const { deleted, failed, error } = await bulkDelete(apiPath, ids);
        if (deleted.length) onDeleted(deleted);
        if (failed.length) {
          notify({
            title: "Bazı kayıtlar silinemedi",
            message: `${failed.length} kayıt silinemedi.${error ? ` ${error}` : ""}`,
          });
        }
      } finally {
        setIsDeleting(false);
      }
    },
    [apiPath, onDeleted, confirm, notify],
  );

  return { deleteOne, deleteMany, isDeleting };
}
