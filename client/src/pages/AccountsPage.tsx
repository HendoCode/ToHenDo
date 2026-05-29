import { useState, useEffect } from "react";
import { api } from "../api/client.ts";
import type { Account } from "../api/types.ts";

export function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", institution: "USAA", type: "checking" as Account["type"], current_balance: "" });

  useEffect(() => {
    api.get<Account[]>("/accounts").then((a) => { setAccounts(a); setLoading(false); });
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const acct = await api.post<Account>("/accounts", { ...form, current_balance: parseFloat(form.current_balance) || 0 });
    setAccounts((prev) => [...prev, acct]);
    setShowForm(false);
    setForm({ name: "", institution: "USAA", type: "checking", current_balance: "" });
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Accounts</h1>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="bg-brand-500 hover:bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          + Add Account
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="bg-gray-900 rounded-xl p-4 mb-6 space-y-3">
          <input
            required placeholder="Account name (e.g. USAA Checking)"
            value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-500"
          />
          <input
            placeholder="Institution (e.g. USAA)"
            value={form.institution} onChange={(e) => setForm((f) => ({ ...f, institution: e.target.value }))}
            className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-500"
          />
          <select
            value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as Account["type"] }))}
            className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="checking">Checking</option>
            <option value="savings">Savings</option>
            <option value="credit">Credit Card</option>
            <option value="loan">Loan</option>
            <option value="investment">Investment</option>
          </select>
          <input
            type="number" step="0.01" placeholder="Current balance"
            value={form.current_balance} onChange={(e) => setForm((f) => ({ ...f, current_balance: e.target.value }))}
            className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-500"
          />
          <div className="flex gap-2">
            <button type="submit" className="bg-brand-500 hover:bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex-1">Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="text-gray-400 hover:text-white px-4 py-2 rounded-lg text-sm">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : accounts.length === 0 ? (
        <p className="text-gray-500">No accounts yet. Add your USAA checking and savings to get started.</p>
      ) : (
        <div className="space-y-3">
          {accounts.map((a) => (
            <div key={a.id} className="bg-gray-900 rounded-xl p-4 flex items-center justify-between">
              <div>
                <div className="font-medium text-white">{a.name}</div>
                <div className="text-xs text-gray-400">{a.institution} · {a.type}</div>
              </div>
              <div className={`font-mono font-semibold ${a.current_balance >= 0 ? "text-income" : "text-expense"}`}>
                ${Math.abs(a.current_balance).toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
