-- DR.MAGED MEDIA: everything the app needs in a fresh Supabase project.
-- Run the whole file once in the SQL Editor. Safe to run again.

create table if not exists public.dashboard (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.dashboard enable row level security;
drop policy if exists own_row on public.dashboard;
create policy own_row on public.dashboard for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.dashboard from anon;
grant select, insert, update, delete on public.dashboard to authenticated;

create table if not exists public.content_items (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  status text not null default 'draft' check (status in ('draft','approval','ready','published')),
  link text,
  due_date date,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  ai jsonb not null default '{}'::jsonb,
  notes text,
  notion_page_id text,
  notion_synced_at timestamptz
);
alter table public.content_items enable row level security;
drop policy if exists own_rows on public.content_items;
create policy own_rows on public.content_items for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.content_items from anon;
grant select, insert, update, delete on public.content_items to authenticated;
create index if not exists content_items_user_status_idx on public.content_items (user_id, status);

-- Telegram updates seen by the bot webhook, so a retry cannot create a second item.
create table if not exists public.telegram_updates (
  update_id bigint primary key,
  received_at timestamptz not null default now(),
  kind text,
  item_id bigint
);
alter table public.telegram_updates enable row level security;
revoke all on public.telegram_updates from anon, authenticated;
