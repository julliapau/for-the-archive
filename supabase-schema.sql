-- Run this in Supabase Dashboard > SQL Editor.
create table if not exists public.works (
  id uuid primary key,
  title text not null,
  author text not null,
  pairing text not null,
  link text,
  tags text[] default '{}',
  summary text,
  notes text,
  picture text,
  created_at timestamptz not null default now()
);

alter table public.works enable row level security;
grant select, insert, update, delete on public.works to anon;

create policy "Anyone can view archive works" on public.works
  for select to anon using (true);
create policy "Anyone can add archive works" on public.works
  for insert to anon with check (true);
create policy "Anyone can edit archive works" on public.works
  for update to anon using (true) with check (true);
create policy "Anyone can delete archive works" on public.works
  for delete to anon using (true);
