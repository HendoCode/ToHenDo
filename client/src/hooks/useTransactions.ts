import { useState, useEffect, useCallback } from "react";
import { api } from "../api/client.ts";
import type { Transaction } from "../api/types.ts";

export function useTransactions(opts?: { from?: string; to?: string; accountId?: number; envelopeId?: number }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (opts?.from) params.set("from", opts.from);
    if (opts?.to) params.set("to", opts.to);
    if (opts?.accountId) params.set("account_id", String(opts.accountId));
    if (opts?.envelopeId) params.set("envelope_id", String(opts.envelopeId));
    const qs = params.toString();
    const data = await api.get<Transaction[]>(`/transactions${qs ? `?${qs}` : ""}`);
    setTransactions(data);
    setLoading(false);
  }, [opts?.from, opts?.to, opts?.accountId, opts?.envelopeId]);

  useEffect(() => { load(); }, [load]);

  const moveToDate = async (id: number, date: string) => {
    const updated = await api.patch<Transaction>(`/transactions/${id}/date`, { date });
    setTransactions((prev) => prev.map((t) => (t.id === id ? updated : t)));
  };

  const reassignEnvelope = async (id: number, envelopeId: number | null) => {
    const updated = await api.patch<Transaction>(`/transactions/${id}/envelope`, { envelope_id: envelopeId });
    setTransactions((prev) => prev.map((t) => (t.id === id ? updated : t)));
  };

  return { transactions, loading, reload: load, moveToDate, reassignEnvelope };
}
