import { Hono } from "hono";
import { nanoid } from "nanoid";

import { findUserByGoogleId, createUser, createSession, getSession, deleteSession } from "../db/queries.ts";

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo";
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

export function parseCookieHeader(header: string): Record<string, string> {
  return Object.fromEntries(
    header.split(";").map((part) => {
      const [k, ...v] = part.trim().split("=");
      return [k.trim(), v.join("=").trim()];
    })
  );
}

export function authRoutes(db: import("node:sqlite").DatabaseSync) {
  const app = new Hono();

  app.get("/login", (c) => {
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
      response_type: "code",
      scope: "openid email profile",
      access_type: "offline",
      prompt: "select_account",
    });
    return c.redirect(`${GOOGLE_AUTH_URL}?${params}`);
  });

  app.get("/callback", async (c) => {
    const code = c.req.query("code");
    if (!code) return c.json({ error: "No code provided" }, 400);

    const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
        grant_type: "authorization_code",
      }),
    });
    const tokens = await tokenRes.json() as { access_token?: string };
    if (!tokens.access_token) return c.json({ error: "Token exchange failed" }, 500);

    const userRes = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const profile = await userRes.json() as { sub: string; email: string; name: string; picture: string };

    let user = findUserByGoogleId(db, profile.sub);
    if (!user) {
      user = createUser(db, { google_id: profile.sub, email: profile.email, name: profile.name, avatar_url: profile.picture });
    }

    const sessionId = nanoid(32);
    createSession(db, sessionId, user.id, new Date(Date.now() + SESSION_DURATION_MS));

    c.header("Set-Cookie", `session=${sessionId}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DURATION_MS / 1000}`);
    return c.redirect(process.env.APP_URL ?? "http://localhost:5173");
  });

  app.post("/logout", (c) => {
    const cookie = c.req.header("Cookie") ?? "";
    const sessionId = parseCookieHeader(cookie)["session"];
    if (sessionId) deleteSession(db, sessionId);
    c.header("Set-Cookie", "session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
    return c.json({ ok: true });
  });

  app.get("/me", (c) => {
    const user = c.get("user" as never) as ReturnType<typeof getSession>;
    return c.json({ user: user ?? null });
  });

  return app;
}
