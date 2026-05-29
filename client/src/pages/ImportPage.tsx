import { useState, useEffect, useRef } from "react";
import { api } from "../api/client.ts";
import type { Account, ImportPreview, ImportPreviewRow } from "../api/types.ts";

export function ImportPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState<string>("");
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [rows, setRows] = useState<(ImportPreviewRow & { skip: boolean; envelope_id: number | null })[]>([]);
  const [importing, setImporting] = useState(false);
  const [done, setDone] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.get<Account[]>("/accounts").then(setAccounts);
  }, []);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !accountId) return;
    const form = new FormData();
    form.append("file", file);
    form.append("account_id", accountId);
    form.append("institution", "USAA");
    const result = await api.upload<ImportPreview>("/imports/preview", form);
    setPreview(result);
    setRows(result.rows.map((r) => ({ ...r, skip: r.is_duplicate, envelope_id: null })));
    setDone(null);
  };

  const commit = async () => {
    if (!accountId || !rows.length) return;
    setImporting(true);
    const result = await api.post<{ imported: number }>("/imports/commit", {
      account_id: Number(accountId),
      institution: "USAA",
      rows,
    });
    setDone(result.imported);
    setImporting(false);
    setPreview(null);
    setRows([]);
    if (fileRef.current) fileRef.current.value = "";
  };

  const amtClass = (amount: number) =>
    amount >= 0 ? "text-income" : "text-expense";

  return (
    <div className="p-4 md:p-6 max-w-4xl">
      <h1 className="text-2xl font-bold text-white mb-6">Import Transactions</h1>

      {done !== null && (
        <div className="mb-4 bg-income/10 border border-income/30 rounded-xl p-4 text-income">
          Imported {done} transaction{done !== 1 ? "s" : ""} successfully.
        </div>
      )}

      <div className="bg-gray-900 rounded-xl p-4 mb-6 space-y-4">
        <div>
          <label className="text-sm text-gray-400 block mb-1">Account</label>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">Select account…</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.name} ({a.institution})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm text-gray-400 block mb-1">USAA CSV file</label>
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            disabled={!accountId}
            onChange={handleFile}
            className="text-sm text-gray-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:bg-brand-500 file:text-white hover:file:bg-brand-600 cursor-pointer disabled:opacity-40"
          />
        </div>
      </div>

      {preview && rows.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-gray-400">
              {preview.total} rows · <span className="text-warning">{preview.duplicates} duplicates pre-skipped</span>
            </div>
            <button
              onClick={commit}
              disabled={importing}
              className="bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              {importing ? "Importing…" : `Import ${rows.filter((r) => !r.skip).length} rows`}
            </button>
          </div>

          <div className="bg-gray-900 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 text-xs">
                  <th className="text-left p-3">Skip</th>
                  <th className="text-left p-3">Date</th>
                  <th className="text-left p-3">Description</th>
                  <th className="text-left p-3">Category</th>
                  <th className="text-right p-3">Amount</th>
                  <th className="text-left p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr
                    key={i}
                    className={`border-b border-gray-800/50 ${row.skip ? "opacity-40" : ""} ${row.is_duplicate ? "bg-warning/5" : ""}`}
                  >
                    <td className="p-3">
                      <input
                        type="checkbox"
                        checked={row.skip}
                        onChange={(e) => setRows((prev) => prev.map((r, j) => j === i ? { ...r, skip: e.target.checked } : r))}
                        className="accent-brand-500"
                      />
                    </td>
                    <td className="p-3 text-gray-300 font-mono text-xs">{row.date}</td>
                    <td className="p-3 text-gray-200 max-w-xs truncate">{row.description}</td>
                    <td className="p-3 text-gray-400 text-xs">{row.suggested_envelope}</td>
                    <td className={`p-3 text-right font-mono font-semibold ${amtClass(row.amount)}`}>
                      {row.amount >= 0 ? "+" : ""}${row.amount.toFixed(2)}
                    </td>
                    <td className="p-3 text-xs text-gray-500">{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
