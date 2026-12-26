# Putting DR.MAGED back from nothing

Written for someone who is not a developer. Do the steps in order. Each step says what you should see when it worked.
Time: about 20 minutes.

## What you need before you start
- The GitHub account that owns `1dr-dexter/science-strength-hq`.
- The Supabase account `3magedzain@gmail.com`. Its password is in the Instinct vault ("Supabase" login).
- The data copy: the private repo `drmaged-data` (or the newest `data/*.json` file if the daily job ran).

## 1. The site itself
1. Open https://github.com/1dr-dexter/science-strength-hq
2. Click the green **Code** button, then **Download ZIP**. Unzip it anywhere.
3. To look at it on this machine: open a terminal in that folder and run `docker compose up`.
   Then open http://localhost:8080. You should see the app with the navy and orange screen.
   Nothing needs installing except Docker Desktop.
   **Not tested yet:** the Dockerfile and compose file were written but never built, because the machine that wrote
   them has no Docker. So treat this step as unproven until the first `docker compose up` succeeds on your machine.
   If it fails, the exact command to send me is `docker compose up --build` and the last 20 lines of the output.
   Nothing else in this file depends on Docker: opening `index.html` directly in a browser also works, and the
   device copy works offline once the page has been opened online once.
4. To publish it again: the repo already deploys itself. Any commit to `main` puts the site back at
   https://1dr-dexter.github.io/science-strength-hq/ in about a minute.

## 2. The database
1. Go to https://supabase.com/dashboard and sign in with `3magedzain@gmail.com`.
2. **New project**. Name `drmaged-media`, region **Frankfurt (eu-central-1)**, and let it make a database password.
   Save that password in the vault. Wait until the project says **Healthy** (about 2 minutes).
3. Open **SQL Editor**, paste the whole of `supabase/schema.sql` from the repo, press **Run**.
   You should see "Success. No rows returned".
4. Open **Project Settings → API** and copy the **Project URL** and the **publishable key**.
5. Open `index.html` and `studio.html` in the unzipped folder with a text editor, replace the two lines
   `SB_URL` and `SB_KEY` with the new ones, and save. Commit and push those two files.
6. Open **Authentication → URL Configuration** and set the **Site URL** to your app's address
   (for example `https://1dr-dexter.github.io/science-strength-hq/`), so the sign-in link comes back to the app.
7. Open the app, type your email, and tap the link Supabase emails you. You should land signed in.
   Do this **before** turning sign-ups off, or you cannot create your own account.
8. Now open **Authentication → Sign In / Providers** and turn **Allow new users to sign up** off.

## 3. The AI actions
1. Get a Gemini key at https://aistudio.google.com/app/apikey (free tier is enough).
2. In Supabase: **Edge Functions → Secrets → Add**, name `GEMINI_API_KEY`, paste the key, Save.
3. **Edge Functions → ai** and confirm it is deployed. In its Settings, "Verify JWT" must be **off**.
4. Open the studio, tap any of the six team cards, press **شغّل**. You should get real Arabic text in about 20 seconds.

## 4. Your data
1. The daily job in `.github/workflows/backup.yml` writes `data/content_items-YYYY-MM-DD.json` and
   `data/dashboard-YYYY-MM-DD.json` into a **private** repo. It is switched off in public repos on purpose.
2. To bring the data back: open the newest `content_items-*.json`, take the `rows` array, and in Supabase
   **SQL Editor** run:
   `insert into public.content_items (user_id, title, status, link, due_date, published_at, created_at, ai) select '<your user id>', title, status, link, due_date, published_at, created_at, ai from jsonb_to_recordset('<the rows>'::jsonb) as x(title text, status text, link text, due_date date, published_at timestamptz, created_at timestamptz, ai jsonb);`
   Your user id is in **Authentication → Users**.
3. Check: open the studio and the numbers on the cards should match the file.

## What to check when it is back
- The dashboard opens and saves a landing (the "حفظ" button turns green).
- The studio shows four numbers, all from the database, none invented.
- One AI button returns real text.
- The old project `awlxiofbibqfvxnnjynp` is still there and untouched, as the documented fallback.

## Notion mirror (one way)
1. In Notion: Settings → Connections (Developer tools) → the connection named **DR.MAGED MEDIA** must exist.
   Its token goes into Supabase → Edge Functions → Secrets as `NOTION_TOKEN`.
2. Open the page the mirror should live under, ••• menu → Connections → **DR.MAGED MEDIA**.
   Without this step the token can see nothing, which is the usual cause of an empty mirror.
3. Create the database inside that page with columns: Name (title), Status (select: draft, approval, ready, published),
   Due (date), Link (url), Script (rich text). Its id goes into the secrets as `NOTION_DB_ID`.
4. The app pushes after every save, in the background. Nothing is ever read back from Notion, and a Notion failure
   never blocks a save.
