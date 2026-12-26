// One-way push: content items go out to a Notion database. Nothing is ever read back.
// Failure never blocks the app: the row simply keeps no notion_page_id and is retried later.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "https://vmfvqvsxqizknzpqidvd.supabase.co";
const PUB = Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? Deno.env.get("SUPABASE_ANON_KEY") ?? "sb_publishable_zE6ELMCrdModz0vqucnM6g_MUyJL0WQ";
const TOKEN = Deno.env.get("NOTION_TOKEN") ?? "";
const DB = Deno.env.get("NOTION_DB_ID") ?? "";
const NV = "2022-06-28";
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const clip = (s: unknown, n: number) => String(s ?? "").slice(0, n);

function properties(item: any) {
  const ai = item.ai ?? {};
  const script = ai.script ?? ai["script"] ?? "";
  return {
    Name: { title: [{ text: { content: clip(item.title, 1800) } }] },
    Status: { select: { name: clip(item.status, 60) } },
    Due: item.due_date ? { date: { start: item.due_date } } : { date: null },
    Link: item.link ? { url: clip(item.link, 1800) } : { url: null },
    Script: { rich_text: script ? [{ text: { content: clip(script, 1900) } }] : [] },
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  if (!TOKEN || !DB) return json({ ok: false, configured: false, error: "notion not configured" }, 200);
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json({ ok: false, error: "missing session" }, 401);
  const who = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { Authorization: auth, apikey: PUB } });
  if (!who.ok) return json({ ok: false, error: "bad session" }, 401);

  let body: any = {};
  try { body = await req.json(); } catch { return json({ ok: false, error: "bad json" }, 400); }
  const id = body.id;
  if (!id) return json({ ok: false, error: "id required" }, 400);

  const headers = { Authorization: auth, apikey: PUB };
  const rowRes = await fetch(`${SUPABASE_URL}/rest/v1/content_items?id=eq.${encodeURIComponent(id)}&select=*`, { headers });
  if (!rowRes.ok) return json({ ok: false, error: "read failed " + rowRes.status }, 502);
  const rows = await rowRes.json();
  if (!rows.length) return json({ ok: false, error: "not found" }, 404);
  const item = rows[0];

  const nh = { Authorization: `Bearer ${TOKEN}`, "Notion-Version": NV, "Content-Type": "application/json" };
  let pageId = item.notion_page_id as string | null;
  let res: Response;
  if (pageId) {
    res = await fetch(`https://api.notion.com/v1/pages/${pageId}`, { method: "PATCH", headers: nh, body: JSON.stringify({ properties: properties(item) }) });
  } else {
    res = await fetch("https://api.notion.com/v1/pages", {
      method: "POST", headers: nh,
      body: JSON.stringify({ parent: { database_id: DB }, properties: properties(item) }),
    });
  }
  const raw = await res.text();
  if (!res.ok) {
    return json({ ok: false, status: res.status, error: raw.slice(0, 300) }, 200);
  }
  const page = JSON.parse(raw);
  pageId = page.id ?? pageId;
  await fetch(`${SUPABASE_URL}/rest/v1/content_items?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { ...headers, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ notion_page_id: pageId, notion_synced_at: new Date().toISOString() }),
  });
  return json({ ok: true, page_id: pageId, url: page.url ?? null });
});
