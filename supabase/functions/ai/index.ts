// AI proxy for the content studio. The Gemini key lives here, never in the browser.
// The caller must present a real project session; we verify it against GoTrue ourselves.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "https://vmfvqvsxqizknzpqidvd.supabase.co";
const PUB =
  Deno.env.get("SB_PUBLISHABLE_KEY") ??
  Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ??
  Deno.env.get("SUPABASE_ANON_KEY") ??
  "sb_publishable_zE6ELMCrdModz0vqucnM6g_MUyJL0WQ";
const GKEY = Deno.env.get("GEMINI_API_KEY") ?? "";
const MODELS = [Deno.env.get("GEMINI_MODEL") ?? "gemini-helium", "gemini-3.8-flash", "gemini-3.5-flash-lite"];

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const BRAND =
  "أنت جزء من فريق DR.MAGED (Science and Strength) للتأهيل وبناء العضلات من غير إصابات. اكتب بالمصري البسيط، هادي وتعليمي. " +
  "ممنوع تخترع أرقام أو نتايج أو دراسات أو وعود طبية. ممنوع تكتب اسم أي عميل أو تفاصيل صحية عن حد. لو الرقم مش موجود قول إنه مش موجود. " +
  "الهوك يذكر لحظة وموضع في الجسم، مش موضوع عام. سطر يشيل اللوم عن المشاهد، اختبار ذاتي ١٠ ثواني، حل واحد بكلمة تذكير واحدة، دليل بجدول زمني ورقم، " +
  "CTA بكلمة واحدة، وسطر تحذير: لو الألم استمر أو في تنميل لازم يكشف عند دكتور.";

function promptFor(action: string, item: any, counts: any) {
  const nums = counts
    ? `أرقام حقيقية من اللوحة: ${counts.all ?? 0} محتوى، ${counts.approval ?? 0} مستني موافقة، ${counts.ready ?? 0} جاهز للنشر، ${counts.late ?? 0} متأخر، ${counts.wins ?? 0} اتنشر النهارده، ${counts.tomorrow ?? 0} تسليمه بكرة.`
    : "مفيش أرقام متاحة.";
  const it = item ? `العنصر: ${String(item.title ?? "").slice(0, 160)}${item.due_date ? " (تسليم " + item.due_date + ")" : ""}.\n` : "";
  switch (action) {
    case "angles":
      return `${BRAND}\n${it}اقترح ٣ زوايا تسويقية لعرض الأسبوع. لكل زاوية: الجمهور، الهوك (لحظة + موضع)، والـ CTA على واتساب. ٣ سطور لكل زاوية بالكتير.`;
    case "script":
      return `${BRAND}\n${it}اكتب اسكريبت ريل ٣٠ ثانية بالترتيب: هوك، سطر شيل اللوم، اختبار ذاتي ١٠ ثواني، حل واحد بكلمة تذكير، دليل بشكل جسم وجدول زمني ورقم، CTA بكلمة واحدة، سطر التحذير. وبعده كابشن قصير و٣ هاشتاجات.`;
    case "thumb":
      return `${BRAND}\n${it}اديني برومبت ثامبنيل ٩:١٦: العنوان ٤ كلمات، والشكل والألوان (كحلي وبرتقالي) والعناصر، جاهز يتلصق في مولّد صور.`;
    case "numbers":
      return `${BRAND}\n${nums}\nحلّل الأرقام دي: أكمّل إيه، أوقف إيه، وإيه الخطوة الواحدة الأسبوع ده. ٥ سطور بالكتير.`;
    case "ads":
      return `${BRAND}\n${it}خطة اختبار إعلان بميزانية صغيرة: الجمهور، ٢ كرييتف (وصف قصير لكل واحد)، ومعيار الإيقاف.`;
    case "priority":
      return `${BRAND}\n${nums}\nدي حالة الشغل. رتّب أهم ٣ حاجات النهارده، وكل واحدة بسببها في سطر، وقول إيه اللي يستنى.`;
    default:
      return `${BRAND}\n${it}ساعدني في المحتوى ده.`;
  }
}

function textOf(payload: any): string {
  if (!payload) return "";
  if (typeof payload.output_text === "string" && payload.output_text.trim()) return payload.output_text.trim();
  const parts: string[] = [];
  const walk = (v: any) => {
    if (!v) return;
    if (typeof v === "string") return;
    if (Array.isArray(v)) { v.forEach(walk); return; }
    if (typeof v === "object") {
      if (v.type === "text" && typeof v.text === "string") parts.push(v.text);
      else if (typeof v.text === "string" && !v.type) parts.push(v.text);
      for (const k of ["steps", "output", "content", "parts", "candidates", "message"]) walk(v[k]);
    }
  };
  walk(payload);
  const joined = parts.join("\n").trim();
  if (joined) return joined;
  if (typeof payload.output === "string") return payload.output.trim();
  return "";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  if (!GKEY) return json({ error: "no key configured" }, 500);

  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json({ error: "missing session" }, 401);
  const who = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { Authorization: auth, apikey: PUB } });
  if (!who.ok) return json({ error: "bad session" }, 401);

  let body: any = {};
  try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  const action = String(body.action ?? "").slice(0, 24);
  const prompt = promptFor(action, body.item ?? null, body.counts ?? null);

  let lastStatus = 0, lastMsg = "";
  for (const model of MODELS) {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": GKEY, "Api-Revision": "2026-05-20" },
      body: JSON.stringify({ model, input: prompt }),
    });
    const raw = await res.text();
    let data: any = {};
    try { data = JSON.parse(raw); } catch { /* keep raw */ }
    if (res.ok) {
      const text = textOf(data);
      if (text) return json({ text, model });
      return json({ error: "empty answer", raw: raw.slice(0, 400) }, 502);
    }
    lastStatus = res.status;
    lastMsg = (data?.error?.message ?? raw ?? "").toString().slice(0, 300);
    if (res.status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(lastMsg)) {
      return json({ code: "quota", error: "quota", detail: lastMsg }, 429);
    }
    if (res.status !== 404) break;
  }
  return json({ error: lastMsg || "upstream " + lastStatus }, 502);
});
