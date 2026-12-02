-- Curriculum: subjects, modules, lessons and objectives, with their
-- translations, and which lessons each class can access.

-- Tables ----------------------------------------------------------------------

create table public.subjects (
  subject_id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create table public.subject_translations (
  subject_id uuid not null references public.subjects,
  language_id text not null references public.languages,
  name text not null,
  primary key (subject_id, language_id)
);

create table public.modules (
  module_id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects,
  grade smallint not null check (grade between 7 and 12),
  position smallint not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index modules_subject_id_idx on public.modules (subject_id);

create table public.module_translations (
  module_id uuid not null references public.modules,
  language_id text not null references public.languages,
  name text not null,
  description text,
  primary key (module_id, language_id)
);

create table public.lessons (
  lesson_id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules,
  position smallint not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index lessons_module_id_idx on public.lessons (module_id);

create table public.lesson_translations (
  lesson_id uuid not null references public.lessons,
  language_id text not null references public.languages,
  name text not null,
  description text,
  primary key (lesson_id, language_id)
);

create table public.lesson_classes (
  lesson_id uuid not null references public.lessons,
  class_id uuid not null references public.classes,
  is_active boolean not null default false,
  quiz_active boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (lesson_id, class_id)
);

create index lesson_classes_class_id_idx on public.lesson_classes (class_id);

create table public.objectives (
  objective_id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons,
  position smallint not null,
  is_wrap_up boolean not null default false,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index objectives_lesson_id_idx on public.objectives (lesson_id);

-- One wrap-up objective per lesson.
create unique index objectives_one_wrap_up_idx on public.objectives (lesson_id)
  where is_wrap_up and deleted_at is null;

create table public.objective_translations (
  objective_id uuid not null references public.objectives,
  language_id text not null references public.languages,
  name text not null,
  statement text not null,
  success_criteria jsonb not null,
  common_mistakes jsonb,
  question text,
  marking_guide text,
  primary key (objective_id, language_id)
);

-- Access helper ---------------------------------------------------------------

-- Lessons active in the caller's classes.
create function private.my_active_lesson_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select lesson_id from public.lesson_classes
  where is_active and class_id in (select private.my_class_ids());
$$;

revoke all on function private.my_active_lesson_ids() from public;
grant execute on function private.my_active_lesson_ids() to authenticated;

-- Row-level security ----------------------------------------------------------
-- The admin manages all curriculum. Others never see soft-deleted rows.
-- Translations follow their parent's read rule.

alter table public.subjects enable row level security;
alter table public.subject_translations enable row level security;
alter table public.modules enable row level security;
alter table public.module_translations enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_translations enable row level security;
alter table public.lesson_classes enable row level security;
alter table public.objectives enable row level security;
alter table public.objective_translations enable row level security;

grant select, insert, update, delete on
  public.subjects,
  public.subject_translations,
  public.modules,
  public.module_translations,
  public.lessons,
  public.lesson_translations,
  public.objectives,
  public.objective_translations
to authenticated;

-- Teachers may only switch a lesson or its quiz on and off.
grant select, insert, delete on public.lesson_classes to authenticated;
grant update (is_active, quiz_active) on public.lesson_classes to authenticated;

grant select, insert, update, delete on
  public.subjects,
  public.subject_translations,
  public.modules,
  public.module_translations,
  public.lessons,
  public.lesson_translations,
  public.lesson_classes,
  public.objectives,
  public.objective_translations
to service_role;

create policy "admin manages" on public.subjects
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "signed-in users read" on public.subjects
  for select to authenticated
  using (true);

create policy "admin manages" on public.subject_translations
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "signed-in users read" on public.subject_translations
  for select to authenticated
  using (true);

create policy "admin manages" on public.modules
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "signed-in users read" on public.modules
  for select to authenticated
  using (deleted_at is null);

create policy "admin manages" on public.module_translations
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "same as modules" on public.module_translations
  for select to authenticated
  using (module_id in (select module_id from public.modules));

create policy "admin manages" on public.lessons
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "teachers and active classes read" on public.lessons
  for select to authenticated
  using (
    deleted_at is null
    and (
      (select private.is_teacher())
      or lesson_id in (select private.my_active_lesson_ids())
    )
  );

create policy "admin manages" on public.lesson_translations
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "same as lessons" on public.lesson_translations
  for select to authenticated
  using (lesson_id in (select lesson_id from public.lessons));

create policy "admin manages" on public.lesson_classes
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "members read" on public.lesson_classes
  for select to authenticated
  using (class_id in (select private.my_class_ids()));
create policy "teachers add" on public.lesson_classes
  for insert to authenticated
  with check (class_id in (select private.my_teaching_class_ids()));
create policy "teachers update" on public.lesson_classes
  for update to authenticated
  using (class_id in (select private.my_teaching_class_ids()))
  with check (class_id in (select private.my_teaching_class_ids()));

create policy "admin manages" on public.objectives
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "teachers read" on public.objectives
  for select to authenticated
  using (deleted_at is null and (select private.is_teacher()));

create policy "admin manages" on public.objective_translations
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "same as objectives" on public.objective_translations
  for select to authenticated
  using (objective_id in (select objective_id from public.objectives));
