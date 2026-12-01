-- Research tests and questionnaires, their questions, and which classes have
-- one in progress.

-- Tables ----------------------------------------------------------------------

create table public.forms (
  form_id uuid primary key default gen_random_uuid(),
  form_type text not null check (form_type in ('research_test', 'questionnaire')),
  name text not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.form_classes (
  form_id uuid not null references public.forms,
  class_id uuid not null references public.classes,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (form_id, class_id)
);

create index form_classes_class_id_idx on public.form_classes (class_id);

create table public.questions (
  question_id uuid primary key default gen_random_uuid(),
  form_type text not null check (form_type in ('research_test', 'questionnaire')),
  question_type text not null
    check (question_type in ('multiple_choice', 'likert', 'open')),
  correct_option smallint check (correct_option between 1 and 4),
  created_at timestamptz not null default now()
);

create table public.form_questions (
  form_id uuid not null references public.forms,
  question_id uuid not null references public.questions,
  position smallint not null,
  primary key (form_id, question_id)
);

create index form_questions_question_id_idx on public.form_questions (question_id);

create table public.question_translations (
  question_id uuid not null references public.questions,
  language_id text not null references public.languages,
  question text not null,
  options jsonb,
  primary key (question_id, language_id)
);

-- Row-level security ----------------------------------------------------------
-- The admin manages forms. Teachers read them and start them for their own
-- classes. Students get questions through the server.

alter table public.forms enable row level security;
alter table public.form_classes enable row level security;
alter table public.questions enable row level security;
alter table public.form_questions enable row level security;
alter table public.question_translations enable row level security;

grant select, insert, update, delete on
  public.forms,
  public.questions,
  public.form_questions,
  public.question_translations
to authenticated;

-- Teachers may only start and stop a form.
grant select, insert, delete on public.form_classes to authenticated;
grant update (is_active) on public.form_classes to authenticated;

grant select, insert, update, delete on
  public.forms,
  public.form_classes,
  public.questions,
  public.form_questions,
  public.question_translations
to service_role;

create policy "admin manages" on public.forms
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "teachers read" on public.forms
  for select to authenticated
  using (deleted_at is null and (select private.is_teacher()));

create policy "admin manages" on public.form_classes
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "members read" on public.form_classes
  for select to authenticated
  using (class_id in (select private.my_class_ids()));
create policy "teachers add" on public.form_classes
  for insert to authenticated
  with check (class_id in (select private.my_teaching_class_ids()));
create policy "teachers update" on public.form_classes
  for update to authenticated
  using (class_id in (select private.my_teaching_class_ids()))
  with check (class_id in (select private.my_teaching_class_ids()));

create policy "admin manages" on public.questions
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "teachers read" on public.questions
  for select to authenticated
  using ((select private.is_teacher()));

create policy "admin manages" on public.form_questions
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "same as forms" on public.form_questions
  for select to authenticated
  using (form_id in (select form_id from public.forms));

create policy "admin manages" on public.question_translations
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "same as questions" on public.question_translations
  for select to authenticated
  using (question_id in (select question_id from public.questions));
