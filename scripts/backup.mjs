// Daily copy of the studio data out of Supabase into this private repo.
// Secrets come from the environment only: SUPABASE_URL and SUPABASE_SERVICE_KEY.
import { mkdir, writeFile } from "node:fs/promises";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_KEY;
if (!url || !key) { console.error("SUPABASE_URL and SUPABASE_SERVICE_KEY are required"); process.exit(1); }

const stamp = new Date().toISOString().slice(0, 10);
const headers = { apikey: key, Authorization: `Bearer ${key}` };
const tables = ["content_items", "dashboard"];

await mkdir("data", { recursive: true });
let total = 0;
for (const table of tables) {
  const res = await fetch(`${url}/rest/v1/${table}?select=*`, { headers });
  if (!res.ok) { console.error(`${table}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`); process.exit(1); }
  const rows = await res.json();
  total += rows.length;
  await writeFile(`data/${table}-${stamp}.json`, JSON.stringify({ table, exported_at: new Date().toISOString(), rows }, null, 2) + "\n");
  console.log(`${table}: ${rows.length} rows`);
}
await writeFile("data/last-run.json", JSON.stringify({ at: new Date().toISOString(), stamp, rows: total }, null, 2) + "\n");
console.log(`done, ${total} rows`);
