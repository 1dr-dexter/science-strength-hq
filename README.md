# DR.MAGED MEDIA

A private, single-file operations dashboard for DR.MAGED MEDIA: bilingual (English / العربية), with right-to-left layout on Arabic. It started as the coaching business dashboard and keeps the same URL, data and design.

## What it is
- Six sections: Overview, Sales, Marketing, Finance, Operations, Client Support.
- Everything lives in one file: `index.html` (HTML + CSS + JS, no build step, no server).
- Data is saved in the browser's `localStorage` under the key `sshq`, and synced to Supabase (project `awlxiofbibqfvxnnjynp`, table `dashboard`, one row per signed-in user) so it follows you between phone and laptop. Sign in once per device with the email code; offline, the device copy keeps working. **Backup and restore** on the Overview page exports/imports a JSON copy, and keeps the previous cloud copy for a one-tap restore.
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
3. Sign in to GitHub when Antigravity asks, so it can read the private repo.
4. Open the cloned folder. Edit `index.html`, and ask Antigravity's agent for changes.
5. To save changes: Source Control panel -> commit -> push. (Antigravity can run the git commands for you.)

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
- عشان تعدّل من Antigravity: نزّل Antigravity، سجّل دخول بجوجل، اختار Clone Repository، وحط لينك الريبو، وسجّل دخول GitHub لما يطلبه.
