import { Hono } from "hono";

import { getAccounts, createAccount, type User } from "../db/queries.ts";

export function accountRoutes(db: import("node:sqlite").DatabaseSync) {
  const app = new Hono();

  app.get("/", (c) => {
    const user = c.get("user" as never) as User;
    return c.json(getAccounts(db, user.id));
  });

  app.post("/", async (c) => {
    const user = c.get("user" as never) as User;
    const body = await c.req.json();
    const account = createAccount(db, {
      user_id: user.id,
      name: body.name,
      institution: body.institution,
      type: body.type,
      currency: body.currency ?? "USD",
      current_balance: body.current_balance ?? 0,
    });
    return c.json(account, 201);
  });

  return app;
}
