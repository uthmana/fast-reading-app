import {
  DATA_TYPES,
  DATA_TYPE_META,
} from "@/app/(admin)/admin/(utils)/lib/datatransfers/meta";
import { Results, formatCount } from "./excel";
import StatusMessage from "./StatusMessage";
import { tableHead } from "./styles";

/** Created / updated / error counts per data type, then the error list. */
export default function ImportResults({ results }: { results: Results }) {
  const entries = DATA_TYPES.filter((t) => results[t]);
  const totals = entries.reduce(
    (acc, t) => ({
      created: acc.created + results[t]!.created,
      updated: acc.updated + results[t]!.updated,
      errors: acc.errors + results[t]!.errors.length,
    }),
    { created: 0, updated: 0, errors: 0 },
  );

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <StatusMessage variant={totals.errors ? "warning" : "success"}>
        İçe aktarma tamamlandı: <strong>{formatCount(totals.created)}</strong>{" "}
        yeni, <strong>{formatCount(totals.updated)}</strong> güncellendi
        {totals.errors ? (
          <>
            , <strong>{formatCount(totals.errors)}</strong> satırda hata var.
          </>
        ) : (
          "."
        )}
      </StatusMessage>

      <div className="overflow-x-auto rounded-lg border border-brand-tertiary-100">
        <table className="w-full text-sm">
          <caption className="sr-only">İçe aktarma sonuçları</caption>
          <thead className={tableHead}>
            <tr>
              <th scope="col" className="px-4 py-2.5 text-left font-semibold">
                Veri türü
              </th>
              <th scope="col" className="px-4 py-2.5 text-right font-semibold">
                Yeni
              </th>
              <th scope="col" className="px-4 py-2.5 text-right font-semibold">
                Güncellenen
              </th>
              <th scope="col" className="px-4 py-2.5 text-right font-semibold">
                Hata
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-tertiary-50">
            {entries.map((t) => {
              const r = results[t]!;
              return (
                <tr key={t} className="text-gray-700">
                  <th scope="row" className="px-4 py-2.5 text-left font-medium">
                    {DATA_TYPE_META[t].label}
                  </th>
                  <td className="px-4 py-2.5 text-right tabular-nums text-green-700">
                    {formatCount(r.created)}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-brand-primary-100">
                    {formatCount(r.updated)}
                  </td>
                  <td
                    className={`px-4 py-2.5 text-right tabular-nums ${
                      r.errors.length ? "font-semibold text-amber-700" : "text-gray-400"
                    }`}
                  >
                    {formatCount(r.errors.length)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totals.errors ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50">
          <h4 className="border-b border-amber-200 px-4 py-2 text-sm font-semibold text-amber-800">
            Hatalı satırlar
          </h4>
          <ul className="max-h-56 space-y-1 overflow-y-auto px-4 py-3 text-xs text-amber-800">
            {entries.flatMap((t) =>
              results[t]!.errors.map((err, i) => (
                <li key={`${t}-${i}`} className="break-words">
                  {entries.length > 1 ? (
                    <strong>{DATA_TYPE_META[t].label}: </strong>
                  ) : null}
                  {err}
                </li>
              )),
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
