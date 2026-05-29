import { Hono } from "hono";

import { getEnvelopes, createEnvelope, type User } from "../db/queries.ts";

export function envelopeRoutes(db: import("node:sqlite").DatabaseSync) {
  const app = new Hono();

  app.get("/", (c) => {
    const user = c.get("user" as never) as User;
    return c.json(getEnvelopes(db, user.id));
  });

  app.post("/", async (c) => {
    const user = c.get("user" as never) as User;
    const body = await c.req.json();
    const envelope = createEnvelope(db, {
      user_id: user.id,
      name: body.name,
      monthly_budget: body.monthly_budget ?? null,
      color: body.color ?? "#6366f1",
      icon: body.icon ?? "💰",
      sort_order: body.sort_order ?? 0,
    });
    return c.json(envelope, 201);
  });

  return app;
}
