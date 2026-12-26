# DR.MAGED MEDIA

A private, single-file operations dashboard for DR.MAGED MEDIA: bilingual (English / العربية), with right-to-left layout on Arabic. It started as the coaching business dashboard and keeps the same URL, data and design.

## What it is
- Six sections: Overview, Sales, Marketing, Finance, Operations, Client Support.
- Everything lives in one file: `index.html` (HTML + CSS + JS, no build step, no server).
- Data is saved in the browser's `localStorage` under the key `sshq`, and synced to Supabase (project `vmfvqvsxqizknzpqidvd`, table `dashboard`, one row per signed-in user) so it follows you between phone and laptop. Sign in once per device with the email code; offline, the device copy keeps working. **Backup and restore** on the Overview page exports/imports a JSON copy, and keeps the previous cloud copy for a one-tap restore.
- The numbers and names shipped in the file are examples. Press **Clear all** before entering real data.
- This is a private back-office tool, not a public page for clients. Use initials for clients with health details.

## Run it
Open `index.html` in any browser. That is all.

To serve it locally instead:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Edit it in Google Antigravity
1. Install Antigravity and sign in with the Google account you want to use.
2. Open the command palette / welcome screen and choose **Clone Repository** (or `Git: Clone`), then paste this repo's URL.
3. Sign in to GitHub when Antigravity asks, so it can read the repo.
4. Open the cloned folder. Edit `index.html`, and ask Antigravity's agent for changes.
5. To save changes: Source Control panel -> commit -> push. (Antigravity can run the git commands for you.)

## Backups: what is true today
- **Code** is versioned on GitHub (`1dr-dexter/science-strength-hq`, branch `main`); every change is a commit, and GitHub Pages redeploys from `main` on its own. A dated copy of the source also lives in Google Drive ("DR.MAGED MEDIA - source backup ...zip").
- **Data** lives in the browser (`localStorage`, key `sshq`) and in Supabase (project `vmfvqvsxqizknzpqidvd`, table `dashboard`). The app keeps the previous cloud copy in `localStorage` (`sshqbak`) and offers "Restore previous" on the Overview page.
- **Version history (in the app, automatic, free):** every change stores the state from just before it inside the same cloud record as the live data (`data.history`). Overview -> Backup and restore -> Version history lists the last **10** with the date and time each was taken, and one tap restores one. A restore is itself a change, so the state it replaced is saved as the newest version: a restore can be undone. History travels with the data between phone and laptop, is included in **Copy backup**, and is capped at 10 so the record cannot grow without limit.
- **Protections against losing data (built in, no extra service):**
  - **Nothing is wiped by accident.** A save that would empty the record or lose most of it (three or more entries and more than a third of them) stops first and asks, in plain words, listing what would be deleted in numbers. Deleting one row, or emptying the record on purpose with **Clear all** (two taps, with the counts shown), still works.
  - **A revision number on the cloud record** (`data.rev`). Every write is read first, then written, and the update is conditional on the `updated_at` it saw. A tab left open on an old copy cannot write over a newer one: it stops, says so, and offers to open the newer copy or keep its own as a separate version. Either way nothing is deleted; the losing copy lands in Version history.
  - **`schemaVersion` in the saved document** (currently `2`), with a migration step per version, so a future update can convert old data instead of dropping it.
  - **Export / Import buttons.** Export downloads a dated `.json` file that holds everything, versions included, and also fills the copy box. Import shows the file's name, size, date and contents, saves the current state as a version first, then asks once before replacing anything.
- **Supabase's free plan has no automatic database backups**, and it pauses a project after a week of low activity (the data is kept, and a paused project can be restored for up to a year). So a data backup is either the **Copy backup** button on the Overview page (paste the JSON somewhere safe, or save it to Drive), or an upgrade to a paid Supabase plan for daily backups.

## Supabase projects: current and previous
- **Current (since 26 Dec 2026):** project `vmfvqvsxqizknzpqidvd` ("drmaged-media"), organization of 3magedzain@gmail.com, region Frankfurt (eu-central-1).
  - Project URL: `https://vmfvqvsxqizknzpqidvd.supabase.co`
  - Publishable key (public, ships in `index.html`): `sb_publishable_zE6ELMCrdModz0vqucnM6g_MUyJL0WQ`
  - Table `dashboard`: `user_id uuid` (primary key, references `auth.users`), `data jsonb`, `updated_at timestamptz`. Row Level Security on, each signed-in user can read, insert and update only their own row.
- **Previous (fallback, kept untouched):** project `awlxiofbibqfvxnnjynp`, same table and columns.
  - Project URL: `https://awlxiofbibqfvxnnjynp.supabase.co`
  - Publishable key: `sb_publishable_ptyd3GkfaUxxDn_o1Y3oUg_kgsgERL5`
  - To roll back, put these two values back in `index.html` (the `SB_URL` and `SB_KEY` lines) and bump `CACHE_NAME` in `sw.js`. Data written to the current project after the switch does not exist in the old one, so export first if the rollback must keep it.

## Structure
```
index.html   the whole app
assets/      brand art used as the full-screen background (phone and laptop crops)
README.md    this file
```

## Notes
- The brand art is the page background: one fixed layer behind the whole app, portrait crop on phones and a wide crop on laptops, with a navy scrim so text keeps its contrast. It is decoration only; every number and form sits on a card above it.
- Fonts load from Google Fonts (Cairo, Space Grotesk, Inter). Offline, the page falls back to system fonts.
- The pain and adherence flags are placeholder thresholds, not a clinical guideline. Set them to your own protocol.

---

# بالعربي

لوحة متابعة شغل الكوتشنج، ملف واحد `index.html`، إنجليزي/عربي مع اتجاه من اليمين لليسار في العربي.
- الأرقام والأسماء اللي في الملف أمثلة. اضغط **Clear all** قبل ما تدخل بياناتك.
- البيانات بتتحفظ في المتصفح بس (localStorage) ومش بتتزامن بين الموبايل واللابتوب. استخدم **Backup and restore** من صفحة Overview للنقل بين الأجهزة.
- الأداة دي شغل داخلي خاص، مش صفحة عامة للعملاء.
- **حماية البيانات:** أي حفظ بيفضي البيانات أو بيقللها بكتير (٣ عناصر أو أكتر وأكتر من التلت) بيوقف ويسأل الأول بأرقام اللي هيتمسح؛ ومسح الكل عن قصد (ضغطتين مع الأرقام) شغال عادي. وكمان كل سجل سحابي عليه رقم نسخة (`data.rev`)، فالتاب القديم مش بيقدر يكتب فوق نسخة أحدث: بيوقف ويقولك وتختار تفتح الأحدث أو تحفظ نسختك كنسخة. وفي `schemaVersion` عشان أي تحديث جاي يحوّل القديم بدل ما يرميه. وزرار **Export** بينزّل ملف بتاريخه فيه كل حاجة، و**Import** بيعرض اسم الملف وحجمه وتاريخه ومحتواه، بيحفظ الحالة الحالية كنسخة الأول، وبعدين يسأل مرة قبل ما يستبدل.
- **سجل النسخ:** كل تعديل بيحفظ الحالة اللي كانت قبله جوه نفس السجل السحابي (`data.history`). في Overview > Backup and restore > Version history بتلاقي آخر ١٠ نسخ بتاريخ ووقت كل واحدة، وبضغطة ترجع أي واحدة. والاسترجاع نفسه بيتحفظ، فتقدر ترجع فيه. العدد محدود بـ١٠ عشان السجل ميكبرش بلا حدود.
- عشان تعدّل من Antigravity: نزّل Antigravity، سجّل دخول بجوجل، اختار Clone Repository، وحط لينك الريبو، وسجّل دخول GitHub لما يطلبه.

## Rebuild safety
- `Dockerfile` + `docker-compose.yml`: serve the app on any machine with `docker compose up`, then http://localhost:8080. No secrets in the image.
- `RESTORE.md`: step-by-step rebuild from nothing, written for a non-developer.
- `supabase/schema.sql`: the whole database in one file.
- `.github/workflows/backup.yml` + `scripts/backup.mjs`: a daily copy of the data into a **private** repo, opening an issue when a run fails. It only runs in a private repository.
- `supabase/functions/ai/index.ts`: the Gemini proxy. The key lives in Edge Function secrets, never in the browser or the repo.

## Notion mirror
`supabase/functions/notion/index.ts` pushes each content item to a Notion database, one way only. Nothing is ever read back from Notion.
It needs two Edge Function secrets: `NOTION_TOKEN` (an internal integration token) and `NOTION_DB_ID` (the database id). Until both exist the function answers "not configured" and the app ignores it.
The push happens after a save, in the background. A failure never blocks a save: the row simply keeps `notion_page_id` empty and is retried on the next page load.
