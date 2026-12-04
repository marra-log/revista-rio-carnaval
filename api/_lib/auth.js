import crypto from "node:crypto";
import { sql, json } from "./db.js";

const COOKIE = "rc_admin";
const MAX_AGE = 12 * 60 * 60; // 12 h
const WINDOW_MIN = 15, MAX_FAILS = 5, MAX_FAILS_GLOBAL = 20; // por IP e no total (contra IPs rotativos)

const b64u = buf => Buffer.from(buf).toString("base64url");

export function verifyPassword(password) {
  const stored = process.env.ADMIN_PASSWORD_HASH || "";
  const [algo, N, r, p, salt, hash] = stored.split("$");
  if (algo !== "scrypt" || !salt || !hash || typeof password !== "string" || !password) return false;
  const expected = Buffer.from(hash, "base64");
  const got = crypto.scryptSync(password, Buffer.from(salt, "base64"), expected.length, { N: +N, r: +r, p: +p, maxmem: 256 * 1024 * 1024 });
  return got.length === expected.length && crypto.timingSafeEqual(got, expected);
}

function sign(payload) {
  const body = b64u(JSON.stringify(payload));
  const mac = crypto.createHmac("sha256", process.env.SESSION_SECRET).update(body).digest("base64url");
  return `${body}.${mac}`;
}
function unsign(token) {
  if (!token || !process.env.SESSION_SECRET) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const want = crypto.createHmac("sha256", process.env.SESSION_SECRET).update(body).digest();
  const have = Buffer.from(mac, "base64url");
  if (have.length !== want.length || !crypto.timingSafeEqual(have, want)) return null;
  try { const p = JSON.parse(Buffer.from(body, "base64url").toString()); return p.exp > Date.now() / 1000 ? p : null; } catch { return null; }
}

function cookies(request) {
  const out = {};
  (request.headers.get("cookie") || "").split(";").forEach(c => { const i = c.indexOf("="); if (i > 0) out[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim()); });
  return out;
}

export const sessionCookie = () => {
  const now = Math.floor(Date.now() / 1000);
  return `${COOKIE}=${sign({ sub: "admin", iat: now, exp: now + MAX_AGE })}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${MAX_AGE}`;
};
export const clearCookie = () => `${COOKIE}=; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

export const isAuthed = request => !!unsign(cookies(request)[COOKIE]);

/* Mutações só do próprio site (bloqueia CSRF) */
export function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}

/* Para rotas protegidas: devolve uma Response de erro, ou null se ok */
export function guard(request, { mutation = false } = {}) {
  if (mutation && !sameOrigin(request)) return json({ error: "origin" }, 403);
  if (!isAuthed(request)) return json({ error: "auth" }, 401);
  return null;
}

export function clientIp(request) {
  return (request.headers.get("x-real-ip") || (request.headers.get("x-forwarded-for") || "").split(",")[0] || "unknown").trim().slice(0, 64);
}

export async function tooManyAttempts(ip) {
  const r = await sql`select count(*) filter (where ip = ${ip})::int as mine, count(*)::int as total
    from login_attempts where ok = false and at > now() - make_interval(mins => ${WINDOW_MIN})`;
  return r[0].mine >= MAX_FAILS || r[0].total >= MAX_FAILS_GLOBAL;
}
export async function recordAttempt(ip, ok) {
  await sql`insert into login_attempts (ip, ok) values (${ip}, ${ok})`;
  if (ok) await sql`delete from login_attempts where ip = ${ip} and ok = false`;
  await sql`delete from login_attempts where at < now() - interval '1 day'`;
}
