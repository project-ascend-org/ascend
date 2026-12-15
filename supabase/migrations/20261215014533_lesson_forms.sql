-- Lesson forms: a lesson holds either objectives or forms, never both. A form
-- lesson holds at most one questionnaire and one research test, questionnaire
-- first. Forms run while their lesson runs, so form_classes goes.

-- Forms belong to a lesson ----------------------------------------------------
-- The lesson's translated name names the form, so forms.name goes. Questions
-- are still shared between forms through form_questions.

drop table public.form_classes;

alter table public.forms
  drop column name,
  add column lesson_id uuid not null references public.lessons;

-- At most one live form of each type per lesson. Also the index for lesson_id.
create unique index forms_one_per_type_idx on public.forms (lesson_id, form_type)
  where deleted_at is null;

-- Teachers read every form. Students read the forms of lessons running in
-- their class, as they do the lessons. Questions still reach students only
-- through the server.
drop policy "teachers read" on public.forms;
create policy "teachers and active classes read" on public.forms
  for select to authenticated
  using (
    deleted_at is null
    and (
      (select private.is_teacher())
      or lesson_id in (select private.my_active_lesson_ids())
    )
  );

-- Objectives or forms, never both ---------------------------------------------
-- Deleted rows don't count. The lesson row is locked first, so two saves at
-- once can't each add a different kind.

create function private.one_kind_per_lesson()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.deleted_at is not null then
    return new;
  end if;

  perform 1 from public.lessons l
  where l.lesson_id = new.lesson_id
  for no key update;

  if (
    tg_table_name = 'objectives' and exists (
      select 1 from public.forms f
      where f.lesson_id = new.lesson_id and f.deleted_at is null
    )
  ) or (
    tg_table_name = 'forms' and exists (
      select 1 from public.objectives o
      where o.lesson_id = new.lesson_id and o.deleted_at is null
    )
  ) then
    raise exception 'A lesson holds objectives or forms, never both'
      using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger one_kind_per_lesson
  before insert or update of lesson_id, deleted_at on public.objectives
  for each row execute function private.one_kind_per_lesson();
create trigger one_kind_per_lesson
  before insert or update of lesson_id, deleted_at on public.forms
  for each row execute function private.one_kind_per_lesson();

revoke all on function private.one_kind_per_lesson() from public;

-- Deleting a lesson deletes its forms too -------------------------------------

create or replace function private.soft_delete_children()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.deleted_at is null or old.deleted_at is not null then
    return null;
  end if;

  case tg_table_name
    when 'subjects' then
      update public.modules set deleted_at = new.deleted_at
      where subject_id = new.subject_id and deleted_at is null;
    when 'modules' then
      update public.lessons set deleted_at = new.deleted_at
      where module_id = new.module_id and deleted_at is null;
    when 'lessons' then
      update public.objectives set deleted_at = new.deleted_at
      where lesson_id = new.lesson_id and deleted_at is null;
      update public.forms set deleted_at = new.deleted_at
      where lesson_id = new.lesson_id and deleted_at is null;
  end case;
  return null;
end;
$$;
