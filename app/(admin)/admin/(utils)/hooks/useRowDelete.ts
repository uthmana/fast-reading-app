import { useCallback, useState } from "react";
import {
  apiErrorMessage,
  bulkDelete,
  fetchData,
} from "../lib/fetchData/fetchData";

const DELETE_FAILED = "Silme işlemi başarısız. Lütfen tekrar deneyin.";

/**
 * Delete and bulk delete for an admin list page: asks to confirm, calls the
 * resource's DELETE route (which checks ownership), reports failures with
 * the API's message, and always clears the loading state. `onDeleted` gets
 * the ids that were really deleted.
 */
export function useRowDelete({
  apiPath,
  onDeleted,
}: {
  apiPath: string;
  onDeleted: (ids: number[]) => void;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteOne = useCallback(
    async (row: { id: number } | undefined) => {
      if (!row) return;
      if (!confirm("Bu kaydı silmek istediğine emin misin?")) return;
      setIsDeleting(true);
      try {
        await fetchData({ apiPath, method: "DELETE", payload: { id: row.id } });
        onDeleted([row.id]);
      } catch (error) {
        console.error(error);
        alert(apiErrorMessage(error, DELETE_FAILED));
      } finally {
        setIsDeleting(false);
      }
    },
    [apiPath, onDeleted],
  );

  const deleteMany = useCallback(
    async (rows: { id: number }[] | undefined) => {
      const ids = (rows ?? []).map((row) => row.id);
      if (!ids.length) return;
      if (!confirm(`${ids.length} kaydı silmek istediğine emin misin?`)) return;
      setIsDeleting(true);
      try {
        const { deleted, failed, error } = await bulkDelete(apiPath, ids);
        if (deleted.length) onDeleted(deleted);
        if (failed.length) {
          alert(
            `${failed.length} kayıt silinemedi.${error ? `\n${error}` : ""}`,
          );
        }
      } finally {
        setIsDeleting(false);
      }
    },
    [apiPath, onDeleted],
  );

  return { deleteOne, deleteMany, isDeleting };
}
