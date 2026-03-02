create table if not exists public.bug_reports (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete set null,
  type text not null check (type in ('bug', 'ui', 'suggestion', 'other')),
  description text not null,
  page text,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  created_at timestamptz default now()
);

alter table public.bug_reports enable row level security;

create policy "Authenticated users can insert bug reports"
  on public.bug_reports for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Authenticated users can view bug reports"
  on public.bug_reports for select
  to authenticated
  using (true);

create policy "Authenticated users can update bug reports"
  on public.bug_reports for update
  to authenticated
  using (true);
