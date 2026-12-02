import { DataTypeMeta } from "@/app/(admin)/admin/(utils)/lib/datatransfers/meta";
import StatusMessage from "./StatusMessage";

const fieldChip = "rounded-md border px-2 py-0.5 font-mono text-xs";

const FieldList = ({
  title,
  fields,
  className,
}: {
  title: string;
  fields: string[];
  className: string;
}) => (
  <div className="min-w-0">
    <h5 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
      {title}
    </h5>
    {fields.length ? (
      <ul className="flex flex-wrap gap-1.5">
        {fields.map((f) => (
          <li key={f} className={`${fieldChip} ${className}`}>
            {f}
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-sm text-gray-400">Yok</p>
    )}
  </div>
);

/** Excel columns of one data type, its note and the import tip. */
export default function FieldReference({ meta }: { meta: DataTypeMeta }) {
  return (
    <div className="flex flex-col gap-4">
      <h4 className="font-oswald text-lg text-brand-primary-200">
        Alan Bilgileri
      </h4>
      <div
        className={`grid gap-4 ${meta.importable ? "md:grid-cols-2" : ""}`}
      >
        {meta.importable ? (
          <FieldList
            title="Zorunlu alanlar"
            fields={meta.required}
            className="border-red-200 bg-red-50 text-red-700"
          />
        ) : null}
        <FieldList
          title={meta.importable ? "Opsiyonel alanlar" : "Dışa aktarılan sütunlar"}
          fields={meta.optional}
          className="border-brand-tertiary-100 bg-brand-tertiary-10 text-brand-primary-100"
        />
      </div>
      {meta.note ? (
        <p className="text-sm text-gray-600">
          <strong className="text-brand-primary-200">Not:</strong> {meta.note}
        </p>
      ) : null}
      {meta.importable ? (
        <StatusMessage variant="info">
          <strong>İpucu:</strong> Önce mevcut veriyi dışa aktararak Excel
          şablonunu görün, ardından aynı formatta dosya hazırlayıp içe aktarın.{" "}
          <span className="font-mono">id</span> alanı varsa mevcut kayıt
          güncellenir, yoksa yeni kayıt oluşturulur. Boş bırakılan hücreler
          mevcut değeri değiştirmez.
        </StatusMessage>
      ) : null}
    </div>
  );
}
