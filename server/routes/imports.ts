import { Hono } from "hono";

import { parseCSV, type Institution } from "../parsers/index.ts";
import { suggestEnvelope, inferTransactionType } from "../parsers/usaa.ts";
import { findDuplicateTransaction, bulkInsertTransactions, type Transaction, type User } from "../db/queries.ts";

export function importRoutes(db: import("node:sqlite").DatabaseSync) {
  const app = new Hono();

  app.post("/preview", async (c) => {
    const formData = await c.req.formData();
    const file = formData.get("file") as File | null;
    const institution = (formData.get("institution") as Institution) ?? "USAA";
    const accountId = Number(formData.get("account_id"));
    if (!file || !accountId) return c.json({ error: "file and account_id required" }, 400);

    const user = c.get("user" as never) as User;
    const text = await file.text();
    const rows = parseCSV(institution, text);

    const preview = rows.map((row) => {
      const isDuplicate = !!findDuplicateTransaction(db, user.id, row.date, row.original_description, row.amount);
      return {
        date: row.date,
        description: row.description,
        original_description: row.original_description,
        amount: row.amount,
        usaa_category: row.usaa_category,
        status: row.status,
        suggested_envelope: suggestEnvelope(row.usaa_category),
        type: inferTransactionType(row.amount, row.usaa_category),
        is_duplicate: isDuplicate,
      };
    });

    return c.json({ rows: preview, total: rows.length, duplicates: preview.filter((r) => r.is_duplicate).length });
  });

  app.post("/commit", async (c) => {
    const user = c.get("user" as never) as User;
    const body = await c.req.json() as {
      account_id: number;
      institution: Institution;
      rows: Array<{
        date: string;
        description: string;
        original_description: string;
        amount: number;
        status: Transaction["status"];
        type: Transaction["type"];
        envelope_id?: number | null;
        skip?: boolean;
      }>;
    };

    const toInsert = body.rows
      .filter((r) => !r.skip)
      .map((r): Omit<Transaction, "id" | "created_at" | "updated_at"> => ({
        user_id: user.id,
        account_id: body.account_id,
        envelope_id: r.envelope_id ?? null,
        recurring_rule_id: null,
        amount: r.amount,
        description: r.description,
        original_description: r.original_description,
        date: r.date,
        type: r.type,
        status: r.status,
        is_recurring: 0,
        sort_order: 0,
        notes: null,
      }));

    const imported = bulkInsertTransactions(db, toInsert);

    db.prepare(`
      INSERT INTO import_sessions (user_id, account_id, institution, row_count, imported_count)
      VALUES (?, ?, ?, ?, ?)
    `).run(user.id, body.account_id, body.institution ?? "USAA", body.rows.length, imported);

    return c.json({ imported });
  });

  return app;
}
