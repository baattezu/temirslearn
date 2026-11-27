import type { Context, MiddlewareHandler } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";

// Основная учётка — в секретах (AUTH_USER / AUTH_PASS_HASH), остальные — в таблице users.
// Сессия — подписанная HMAC кука `user.exp.signature` на 30 дней.

const COOKIE = "tl_session";
const TTL_S = 60 * 60 * 24 * 30;
const MAX_FAILURES = 8;
const FAILURE_WINDOW_S = 15 * 60;

const enc = new TextEncoder();

const toB64Url = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

function equal(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function sign(secret: string, data: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  return toB64Url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

async function verifyPassword(pass: string, stored: string) {
  const [scheme, iter, salt, hash] = stored.split("$");
  if (scheme !== "pbkdf2" || !iter || !salt || !hash) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: fromB64(salt), iterations: Number(iter) },
    key,
    256,
  );
  return equal(new Uint8Array(bits), fromB64(hash));
}

export type AuthVars = { Bindings: Env; Variables: { user: string } };

/** Имя пользователя из куки или null. Старые куки `exp.sig` — основной учётки. */
async function sessionUser(env: Env, token: string | undefined): Promise<string | null> {
  if (!token) return null;
  const parts = token.split(".");
  const [user, exp, sig] = parts.length === 2 ? [env.AUTH_USER.toLowerCase(), parts[0], parts[1]] : parts;
  if (!user || !exp || !sig || Number(exp) < Date.now() / 1000) return null;
  const data = parts.length === 2 ? exp : `${user}.${exp}`;
  return equal(enc.encode(sig), enc.encode(await sign(env.SESSION_SECRET, data))) ? user : null;
}

async function checkCredentials(env: Env, user: string, pass: string) {
  if (equal(enc.encode(user), enc.encode(env.AUTH_USER.toLowerCase()))) return verifyPassword(pass, env.AUTH_PASS_HASH);
  const row = await env.DB.prepare("SELECT pass_hash FROM users WHERE name = ?").bind(user).first<{ pass_hash: string }>();
  // без учётки всё равно считаем хеш — одинаковое время ответа
  return (await verifyPassword(pass, row?.pass_hash ?? env.AUTH_PASS_HASH)) && !!row;
}

export async function login(c: Context<{ Bindings: Env }>) {
  const env = c.env;
  const ip = c.req.header("cf-connecting-ip") ?? "local";
  const now = Math.floor(Date.now() / 1000);

  const { n } = (await env.DB.prepare("SELECT COUNT(*) AS n FROM login_failures WHERE ip = ? AND ts > ?")
    .bind(ip, now - FAILURE_WINDOW_S)
    .first<{ n: number }>()) ?? { n: 0 };
  if (n >= MAX_FAILURES) return c.json({ error: "Слишком много попыток, подожди 15 минут" }, 429);

  const body = await c.req.json<{ user?: string; pass?: string }>().catch(() => ({}) as { user?: string; pass?: string });
  const user = (body.user ?? "").trim().toLowerCase();
  const ok = /^[a-z0-9_-]{2,32}$/.test(user) && (await checkCredentials(env, user, body.pass ?? ""));

  if (!ok) {
    await env.DB.prepare("INSERT INTO login_failures (ip, ts) VALUES (?, ?)").bind(ip, now).run();
    return c.json({ error: "Неверный логин или пароль" }, 401);
  }

  await env.DB.prepare("DELETE FROM login_failures WHERE ip = ? OR ts < ?").bind(ip, now - FAILURE_WINDOW_S).run();
  const exp = String(now + TTL_S);
  setCookie(c, COOKIE, `${user}.${exp}.${await sign(env.SESSION_SECRET, `${user}.${exp}`)}`, {
    httpOnly: true,
    secure: new URL(c.req.url).protocol === "https:",
    sameSite: "Lax",
    path: "/",
    maxAge: TTL_S,
  });
  return c.json({ user });
}

export function logout(c: Context) {
  deleteCookie(c, COOKIE, { path: "/" });
  return c.json({ ok: true });
}

export const requireAuth: MiddlewareHandler<AuthVars> = async (c, next) => {
  const user = await sessionUser(c.env, getCookie(c, COOKIE));
  if (!user) return c.json({ error: "unauthorized" }, 401);
  c.set("user", user);
  await next();
};
