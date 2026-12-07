-- Curriculum admin: ordered, soft-deleted subjects, translation timestamps,
-- soft deletes that reach everything below, and the functions the admin area
-- calls for imports, drag-and-drop order and translation.

-- Subjects --------------------------------------------------------------------

alter table public.subjects
  add column position smallint not null default 0,
  add column deleted_at timestamptz;

drop policy "signed-in users read" on public.subjects;
create policy "signed-in users read" on public.subjects
  for select to authenticated
  using (deleted_at is null);

drop policy "signed-in users read" on public.subject_translations;
create policy "same as subjects" on public.subject_translations
  for select to authenticated
  using (subject_id in (select subject_id from public.subjects));

-- Translation timestamps ------------------------------------------------------
-- English is the source. A translation is out of date when its English row
-- changed after it. Saving a row without changing it keeps its timestamp, so
-- re-importing the same English doesn't trigger translation again.

alter table public.subject_translations
  add column updated_at timestamptz not null default now();
alter table public.module_translations
  add column updated_at timestamptz not null default now();
alter table public.lesson_translations
  add column updated_at timestamptz not null default now();
alter table public.objective_translations
  add column updated_at timestamptz not null default now();

create function private.touch_translation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (to_jsonb(new) - 'updated_at') is distinct from (to_jsonb(old) - 'updated_at') then
    new.updated_at := now();
  else
    new.updated_at := old.updated_at;
  end if;
  return new;
end;
$$;

create trigger touch_translation before update on public.subject_translations
  for each row execute function private.touch_translation();
create trigger touch_translation before update on public.module_translations
  for each row execute function private.touch_translation();
create trigger touch_translation before update on public.lesson_translations
  for each row execute function private.touch_translation();
create trigger touch_translation before update on public.objective_translations
  for each row execute function private.touch_translation();

-- Soft deletes reach everything below -----------------------------------------
-- Deleting a subject deletes its modules, a module its lessons, and a lesson
-- its objectives, so nothing is left visible under a deleted parent.

create function private.soft_delete_children()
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
  end case;
  return null;
end;
$$;

create trigger soft_delete_children after update of deleted_at on public.subjects
  for each row execute function private.soft_delete_children();
create trigger soft_delete_children after update of deleted_at on public.modules
  for each row execute function private.soft_delete_children();
create trigger soft_delete_children after update of deleted_at on public.lessons
  for each row execute function private.soft_delete_children();

-- Functions the admin area calls ----------------------------------------------
-- They run with the caller's own rights, so access rules still apply, and
-- refuse anyone but the admin.

-- Writes a whole import in one transaction. The app works out the changes:
-- rows to add or update (with their English text, keyed by id) and ids to
-- remove. Removals run first, so a wrap-up can move to another objective.
create function public.apply_curriculum_import(changes jsonb)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not (select private.is_admin()) then
    raise exception 'Only the admin can import curriculum' using errcode = '42501';
  end if;

  update public.objectives set deleted_at = now()
  where deleted_at is null and objective_id in (
    select value::uuid from jsonb_array_elements_text(changes #> '{removed,objectives}')
  );
  update public.lessons set deleted_at = now()
  where deleted_at is null and lesson_id in (
    select value::uuid from jsonb_array_elements_text(changes #> '{removed,lessons}')
  );
  update public.modules set deleted_at = now()
  where deleted_at is null and module_id in (
    select value::uuid from jsonb_array_elements_text(changes #> '{removed,modules}')
  );
  update public.subjects set deleted_at = now()
  where deleted_at is null and subject_id in (
    select value::uuid from jsonb_array_elements_text(changes #> '{removed,subjects}')
  );

  insert into public.subjects (subject_id, position)
  select subject_id, position
  from jsonb_to_recordset(changes -> 'subjects') as s (subject_id uuid, position smallint)
  on conflict (subject_id) do update set position = excluded.position;

  insert into public.subject_translations (subject_id, language_id, name)
  select subject_id, 'en', name
  from jsonb_to_recordset(changes -> 'subjects') as s (subject_id uuid, name text)
  on conflict (subject_id, language_id) do update set name = excluded.name;

  insert into public.modules (module_id, subject_id, grade, position)
  select module_id, subject_id, grade, position
  from jsonb_to_recordset(changes -> 'modules')
    as m (module_id uuid, subject_id uuid, grade smallint, position smallint)
  on conflict (module_id) do update set
    subject_id = excluded.subject_id,
    grade = excluded.grade,
    position = excluded.position;

  insert into public.module_translations (module_id, language_id, name, description)
  select module_id, 'en', name, description
  from jsonb_to_recordset(changes -> 'modules')
    as m (module_id uuid, name text, description text)
  on conflict (module_id, language_id) do update set
    name = excluded.name,
    description = excluded.description;

  insert into public.lessons (lesson_id, module_id, position)
  select lesson_id, module_id, position
  from jsonb_to_recordset(changes -> 'lessons')
    as l (lesson_id uuid, module_id uuid, position smallint)
  on conflict (lesson_id) do update set
    module_id = excluded.module_id,
    position = excluded.position;

  insert into public.lesson_translations (lesson_id, language_id, name, description)
  select lesson_id, 'en', name, description
  from jsonb_to_recordset(changes -> 'lessons')
    as l (lesson_id uuid, name text, description text)
  on conflict (lesson_id, language_id) do update set
    name = excluded.name,
    description = excluded.description;

  -- Wrap-ups are set after every objective is in place, so a lesson never
  -- holds two at once along the way.
  insert into public.objectives (objective_id, lesson_id, position, is_wrap_up)
  select objective_id, lesson_id, position, false
  from jsonb_to_recordset(changes -> 'objectives')
    as o (objective_id uuid, lesson_id uuid, position smallint)
  on conflict (objective_id) do update set
    lesson_id = excluded.lesson_id,
    position = excluded.position,
    is_wrap_up = false;

  update public.objectives o set is_wrap_up = true
  from jsonb_to_recordset(changes -> 'objectives')
    as x (objective_id uuid, is_wrap_up boolean)
  where o.objective_id = x.objective_id and x.is_wrap_up;

  insert into public.objective_translations (
    objective_id, language_id, name, statement, success_criteria,
    common_mistakes, question, marking_guide
  )
  select objective_id, 'en', name, statement, success_criteria,
    common_mistakes, question, marking_guide
  from jsonb_to_recordset(changes -> 'objectives')
    as o (
      objective_id uuid, name text, statement text, success_criteria jsonb,
      common_mistakes jsonb, question text, marking_guide text
    )
  on conflict (objective_id, language_id) do update set
    name = excluded.name,
    statement = excluded.statement,
    success_criteria = excluded.success_criteria,
    common_mistakes = excluded.common_mistakes,
    question = excluded.question,
    marking_guide = excluded.marking_guide;
end;
$$;

-- Saves a drag-and-drop order: each id's position becomes its place in ids.
create function public.reorder_curriculum(kind text, ids uuid[])
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not (select private.is_admin()) then
    raise exception 'Only the admin can reorder curriculum' using errcode = '42501';
  end if;

  case kind
    when 'subjects' then
      update public.subjects t set position = o.n
      from unnest(ids) with ordinality as o (id, n)
      where t.subject_id = o.id;
    when 'modules' then
      update public.modules t set position = o.n
      from unnest(ids) with ordinality as o (id, n)
      where t.module_id = o.id;
    when 'lessons' then
      update public.lessons t set position = o.n
      from unnest(ids) with ordinality as o (id, n)
      where t.lesson_id = o.id;
    when 'objectives' then
      update public.objectives t set position = o.n
      from unnest(ids) with ordinality as o (id, n)
      where t.objective_id = o.id;
    else
      raise exception 'Unknown curriculum kind: %', kind using errcode = '22023';
  end case;
end;
$$;

-- Curriculum items whose translation into a language is missing or older than
-- their English. Objectives carry their lesson id, so a lesson and its
-- objectives can be translated together.
create function public.stale_curriculum_translations()
returns table (kind text, item_id uuid, lesson_id uuid, language_id text)
language plpgsql
stable
set search_path = ''
as $$
begin
  if not (select private.is_admin()) then
    raise exception 'Only the admin can translate curriculum' using errcode = '42501';
  end if;

  return query
  with targets as (
    select l.language_id from public.languages l where l.language_id <> 'en'
  )
  select 'subject', s.subject_id, null::uuid, t.language_id
  from public.subjects s
  join public.subject_translations en
    on en.subject_id = s.subject_id and en.language_id = 'en'
  cross join targets t
  left join public.subject_translations tr
    on tr.subject_id = s.subject_id and tr.language_id = t.language_id
  where s.deleted_at is null
    and (tr.subject_id is null or tr.updated_at < en.updated_at)
  union all
  select 'module', m.module_id, null::uuid, t.language_id
  from public.modules m
  join public.module_translations en
    on en.module_id = m.module_id and en.language_id = 'en'
  cross join targets t
  left join public.module_translations tr
    on tr.module_id = m.module_id and tr.language_id = t.language_id
  where m.deleted_at is null
    and (tr.module_id is null or tr.updated_at < en.updated_at)
  union all
  select 'lesson', l.lesson_id, l.lesson_id, t.language_id
  from public.lessons l
  join public.lesson_translations en
    on en.lesson_id = l.lesson_id and en.language_id = 'en'
  cross join targets t
  left join public.lesson_translations tr
    on tr.lesson_id = l.lesson_id and tr.language_id = t.language_id
  where l.deleted_at is null
    and (tr.lesson_id is null or tr.updated_at < en.updated_at)
  union all
  select 'objective', o.objective_id, o.lesson_id, t.language_id
  from public.objectives o
  join public.objective_translations en
    on en.objective_id = o.objective_id and en.language_id = 'en'
  cross join targets t
  left join public.objective_translations tr
    on tr.objective_id = o.objective_id and tr.language_id = t.language_id
  where o.deleted_at is null
    and (tr.objective_id is null or tr.updated_at < en.updated_at);
end;
$$;

revoke all on function
  public.apply_curriculum_import(jsonb),
  public.reorder_curriculum(text, uuid[]),
  public.stale_curriculum_translations()
from public;

grant execute on function
  public.apply_curriculum_import(jsonb),
  public.reorder_curriculum(text, uuid[]),
  public.stale_curriculum_translations()
to authenticated;

revoke all on function
  private.touch_translation(),
  private.soft_delete_children()
from public;
