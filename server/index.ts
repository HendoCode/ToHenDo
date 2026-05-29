import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { openDb, migrate } from "./db/migrate.ts";
import { getSession } from "./db/queries.ts";
import { parseCookieHeader, authRoutes } from "./routes/auth.ts";
import { accountRoutes } from "./routes/accounts.ts";
import { envelopeRoutes } from "./routes/envelopes.ts";
import { transactionRoutes } from "./routes/transactions.ts";
import { importRoutes } from "./routes/imports.ts";

const db = openDb();
migrate(db);

const app = new Hono();

app.use(
  "/api/*",
  cors({
    origin: process.env.APP_URL ?? "http://localhost:5173",
    credentials: true,
  })
);

// Session auth middleware
app.use("/api/*", async (c, next) => {
  if (c.req.path.startsWith("/api/auth/") || c.req.path === "/api/health") return next();
  const cookie = c.req.header("Cookie") ?? "";
  const sessionId = parseCookieHeader(cookie)["session"];
  if (!sessionId) return c.json({ error: "Unauthorized" }, 401);
  const session = getSession(db, sessionId);
  if (!session) return c.json({ error: "Unauthorized" }, 401);
  c.set("user" as never, session.user as never);
  return next();
});

app.route("/api/auth", authRoutes(db));
app.route("/api/accounts", accountRoutes(db));
app.route("/api/envelopes", envelopeRoutes(db));
app.route("/api/transactions", transactionRoutes(db));
app.route("/api/imports", importRoutes(db));

app.get("/api/health", (c) => c.json({ ok: true, ts: new Date().toISOString() }));

const port = Number(process.env.PORT ?? 3001);
console.log(`ToHenDo server running on http://localhost:${port}`);

serve({ fetch: app.fetch, port });
