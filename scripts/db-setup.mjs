/* Cria as tabelas e grava o conteúdo atual (data.js, fotos.js, escolas.js) no banco.
   Uso: node --env-file=.env.local scripts/db-setup.mjs [--force]
   Sem --force, só preenche seções que ainda não existem no banco. */
import fs from "node:fs";
import vm from "node:vm";
import { neon } from "@neondatabase/serverless";
import { SECTIONS } from "../api/_lib/db.js";

const sql = neon(process.env.DATABASE_URL);
const force = process.argv.includes("--force");
await sql`create table if not exists site_content (section text primary key, data jsonb not null, updated_at timestamptz not null default now())`;
await sql`create table if not exists login_attempts (id bigserial primary key, ip text not null, at timestamptz not null default now(), ok boolean not null)`;
await sql`create index if not exists login_attempts_ip_at on login_attempts (ip, at)`;

const src = ["js/fotos.js", "js/escolas.js", "js/data.js"].map(f => fs.readFileSync(f, "utf8")).join("\n;\n");
const ctx = vm.createContext({});
const data = vm.runInContext(src + `\n;({${SECTIONS.join(",")}})`, ctx);
let n = 0;
for (const s of SECTIONS) {
  const v = JSON.parse(JSON.stringify(data[s]));
  const r = force
    ? await sql`insert into site_content (section, data) values (${s}, ${JSON.stringify(v)}::jsonb) on conflict (section) do update set data = excluded.data, updated_at = now() returning section`
    : await sql`insert into site_content (section, data) values (${s}, ${JSON.stringify(v)}::jsonb) on conflict (section) do nothing returning section`;
  n += r.length;
}
console.log(`ok: ${n} seções gravadas de ${SECTIONS.length}`);
