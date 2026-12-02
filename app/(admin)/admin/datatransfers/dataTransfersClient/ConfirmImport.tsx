import { MdFileUpload } from "react-icons/md";
import { formatCount } from "./excel";
import { outlineButton, primaryButton } from "./styles";

type Props = {
  sheetCount: number;
  totalRows: number;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Popup body asking before a whole-workbook import. */
export default function ConfirmImport({
  sheetCount,
  totalRows,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <div className="flex flex-col gap-5 px-6 sm:px-8">
      <p className="text-sm text-gray-700">
        <strong>{formatCount(sheetCount)}</strong> sayfada toplam{" "}
        <strong>{formatCount(totalRows)}</strong> satır içe aktarılacak.
      </p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-600">
        <li>Yeni kayıtlar eklenir.</li>
        <li>id veya benzersiz alanı eşleşen kayıtlar güncellenir.</li>
        <li>Bu işlem geri alınamaz.</li>
      </ul>
      <div className="flex flex-col-reverse gap-2 border-t border-brand-tertiary-50 pt-4 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={outlineButton}>
          Vazgeç
        </button>
        <button type="button" onClick={onConfirm} className={primaryButton}>
          <MdFileUpload className="h-5 w-5" aria-hidden="true" />
          İçe Aktar
        </button>
      </div>
    </div>
  );
}
