create table if not exists public.fitness_state (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null,
 revision bigint not null default 1 check (revision > 0)
);
alter table public.fitness_state enable row level security;
revoke all on public.fitness_state from anon;
grant select, insert, update on public.fitness_state to authenticated;
create policy "own read" on public.fitness_state for select to authenticated using ((select auth.uid()) = user_id);
create policy "own insert" on public.fitness_state for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own update" on public.fitness_state for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
