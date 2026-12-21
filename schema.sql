-- برنامج اللياقة والرياضة: بيانات كل مستخدم لوحده، دخول مسجل فقط.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);
create table if not exists public.fitness_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.fitness_state enable row level security;
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "own fitness state" on public.fitness_state;
create policy "own fitness state" on public.fitness_state
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
revoke all on public.profiles, public.fitness_state from anon;
grant select, insert, update, delete on public.profiles, public.fitness_state to authenticated;
create or replace function public.handle_new_fitness_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email,'@',1)))
  on conflict (id) do nothing;
  insert into public.fitness_state (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created_fitness on auth.users;
create trigger on_auth_user_created_fitness
  after insert on auth.users for each row execute function public.handle_new_fitness_user();
