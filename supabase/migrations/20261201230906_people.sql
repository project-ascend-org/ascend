-- Languages, schools, classes and people, plus the access helpers that
-- row-level security policies use.

-- Languages ------------------------------------------------------------------

create table public.languages (
  language_id text primary key,
  name text not null,
  created_at timestamptz not null default now()
);

insert into public.languages (language_id, name)
values ('en', 'English'), ('km', 'ខ្មែរ');

-- Schools and classes ---------------------------------------------------------

create table public.schools (
  school_id uuid primary key default gen_random_uuid(),
  name text not null,
  time_zone text not null default 'Asia/Phnom_Penh',
  created_at timestamptz not null default now()
);

create table public.classes (
  class_id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools,
  name text not null,
  grade smallint not null check (grade between 7 and 12),
  created_at timestamptz not null default now()
);

create index classes_school_id_idx on public.classes (school_id);

-- People ----------------------------------------------------------------------

create table public.profiles (
  profile_id uuid primary key references auth.users on delete cascade,
  username text not null unique,
  full_name text not null,
  role text not null check (role in ('student', 'teacher', 'admin')),
  language_id text not null default 'km' references public.languages,
  theme text,
  example_preferences text,
  delivery_preferences text,
  created_at timestamptz not null default now()
);

create table public.profile_classes (
  profile_id uuid not null references public.profiles on delete cascade,
  class_id uuid not null references public.classes,
  created_at timestamptz not null default now(),
  primary key (profile_id, class_id)
);

create index profile_classes_class_id_idx on public.profile_classes (class_id);

-- Access helpers --------------------------------------------------------------
-- Security definer so policies can look up the caller's role and classes
-- without recursing into row-level security. They only ever answer questions
-- about the caller. Signed-in users may run them but get no access to any
-- table in private.

grant usage on schema private to authenticated;

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where profile_id = (select auth.uid()) and role = 'admin'
  );
$$;

create function private.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where profile_id = (select auth.uid()) and role = 'teacher'
  );
$$;

-- Classes the caller belongs to, as a student or teacher.
create function private.my_class_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select class_id from public.profile_classes
  where profile_id = (select auth.uid());
$$;

-- Classes the caller teaches.
create function private.my_teaching_class_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select pc.class_id
  from public.profile_classes pc
  join public.profiles p on p.profile_id = pc.profile_id
  where pc.profile_id = (select auth.uid()) and p.role = 'teacher';
$$;

-- Everyone in the classes the caller teaches.
create function private.taught_profile_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select profile_id from public.profile_classes
  where class_id in (select private.my_teaching_class_ids());
$$;

revoke all on function
  private.is_admin(),
  private.is_teacher(),
  private.my_class_ids(),
  private.my_teaching_class_ids(),
  private.taught_profile_ids()
from public;

grant execute on function
  private.is_admin(),
  private.is_teacher(),
  private.my_class_ids(),
  private.my_teaching_class_ids(),
  private.taught_profile_ids()
to authenticated;

-- Row-level security ----------------------------------------------------------
-- The admin manages everything in public, except tables the server writes.

alter table public.languages enable row level security;
alter table public.schools enable row level security;
alter table public.classes enable row level security;
alter table public.profiles enable row level security;
alter table public.profile_classes enable row level security;

grant select, insert, update, delete on public.languages to authenticated;
grant select, insert, update, delete on public.schools to authenticated;
grant select, insert, update, delete on public.classes to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, delete on public.profile_classes to authenticated;

grant select, insert, update, delete on
  public.languages,
  public.schools,
  public.classes,
  public.profiles,
  public.profile_classes
to service_role;

create policy "admin manages" on public.languages
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "signed-in users read" on public.languages
  for select to authenticated
  using (true);

create policy "admin manages" on public.schools
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "members read" on public.schools
  for select to authenticated
  using (
    school_id in (
      select school_id from public.classes
      where class_id in (select private.my_class_ids())
    )
  );

create policy "admin manages" on public.classes
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "members read" on public.classes
  for select to authenticated
  using (class_id in (select private.my_class_ids()));

create policy "admin reads" on public.profiles
  for select to authenticated
  using ((select private.is_admin()));
create policy "self and teachers read" on public.profiles
  for select to authenticated
  using (
    profile_id = (select auth.uid())
    or profile_id in (select private.taught_profile_ids())
  );

create policy "admin manages" on public.profile_classes
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "self and teachers read" on public.profile_classes
  for select to authenticated
  using (
    profile_id = (select auth.uid())
    or class_id in (select private.my_teaching_class_ids())
  );
