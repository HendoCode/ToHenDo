import { Hono } from "hono";

import { getTransactions, createTransaction, updateTransactionDate, updateTransactionEnvelope, type User } from "../db/queries.ts";

export function transactionRoutes(db: import("node:sqlite").DatabaseSync) {
  const app = new Hono();

  app.get("/", (c) => {
    const user = c.get("user" as never) as User;
    const { from, to, account_id, envelope_id } = c.req.query();
    return c.json(getTransactions(db, user.id, {
      from,
      to,
      accountId: account_id ? Number(account_id) : undefined,
      envelopeId: envelope_id ? Number(envelope_id) : undefined,
    }));
  });

  app.post("/", async (c) => {
    const user = c.get("user" as never) as User;
    const body = await c.req.json();
    const txn = createTransaction(db, {
      user_id: user.id,
      account_id: body.account_id ?? null,
      envelope_id: body.envelope_id ?? null,
      recurring_rule_id: null,
      amount: body.amount,
      description: body.description,
      original_description: body.original_description ?? null,
      date: body.date,
      type: body.type,
      status: body.status ?? "planned",
      is_recurring: 0,
      sort_order: 0,
      notes: body.notes ?? null,
    });
    return c.json(txn, 201);
  });

  app.patch("/:id/date", async (c) => {
    const body = await c.req.json();
    return c.json(updateTransactionDate(db, Number(c.req.param("id")), body.date));
  });

  app.patch("/:id/envelope", async (c) => {
    const body = await c.req.json();
    return c.json(updateTransactionEnvelope(db, Number(c.req.param("id")), body.envelope_id ?? null));
  });

  return app;
}
