-- Teacher lessons: a class runs one lesson at a time, and the teacher starts,
-- ends and skips its lessons through the functions below. The timestamps let
-- the teacher area find the class's next lesson.

-- Lesson state ----------------------------------------------------------------

alter table public.lesson_classes
  add column started_at timestamptz,
  add column ended_at timestamptz,
  add column skipped_at timestamptz;

-- One lesson runs in a class at a time. Any extra running lessons are switched
-- off first, keeping the newest, so the index can be built.
update public.lesson_classes lc set is_active = false
where lc.is_active and exists (
  select 1 from public.lesson_classes newer
  where newer.class_id = lc.class_id
    and newer.is_active
    and (newer.created_at, newer.lesson_id) > (lc.created_at, lc.lesson_id)
);

create unique index lesson_classes_one_active_idx
  on public.lesson_classes (class_id) where is_active;

grant update (started_at, ended_at, skipped_at)
  on public.lesson_classes to authenticated;

-- Functions the teacher area calls --------------------------------------------
-- They run with the caller's own rights, so access rules still apply, and
-- refuse anyone but the class's teachers and the admin.

-- Starts a lesson for a class and ends any other lesson running there.
create function public.start_lesson(lesson uuid, class uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not (
    class in (select private.my_teaching_class_ids())
    or (select private.is_admin())
  ) then
    raise exception 'Only the class''s teachers can run its lessons' using errcode = '42501';
  end if;
  if not exists (select 1 from public.lessons l where l.lesson_id = lesson) then
    raise exception 'Lesson not found' using errcode = 'P0002';
  end if;

  update public.lesson_classes lc
  set is_active = false, quiz_active = false, ended_at = now()
  where lc.class_id = class and lc.is_active and lc.lesson_id <> lesson;

  insert into public.lesson_classes as lc (lesson_id, class_id, is_active, started_at)
  values (lesson, class, true, now())
  on conflict on constraint lesson_classes_pkey do update set
    is_active = true,
    started_at = coalesce(lc.started_at, now()),
    ended_at = null,
    skipped_at = null;
end;
$$;

-- Ends a lesson running in a class.
create function public.end_lesson(lesson uuid, class uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not (
    class in (select private.my_teaching_class_ids())
    or (select private.is_admin())
  ) then
    raise exception 'Only the class''s teachers can run its lessons' using errcode = '42501';
  end if;

  update public.lesson_classes lc
  set is_active = false, quiz_active = false, ended_at = now()
  where lc.lesson_id = lesson and lc.class_id = class and lc.is_active;
end;
$$;

-- Skips a lesson the class hasn't started, or takes the skip back.
create function public.skip_lesson(lesson uuid, class uuid, skipped boolean)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not (
    class in (select private.my_teaching_class_ids())
    or (select private.is_admin())
  ) then
    raise exception 'Only the class''s teachers can run its lessons' using errcode = '42501';
  end if;
  if not exists (select 1 from public.lessons l where l.lesson_id = lesson) then
    raise exception 'Lesson not found' using errcode = 'P0002';
  end if;

  if skipped then
    insert into public.lesson_classes as lc (lesson_id, class_id, skipped_at)
    values (lesson, class, now())
    on conflict on constraint lesson_classes_pkey do update set skipped_at = now()
    where lc.started_at is null and not lc.is_active;
  else
    update public.lesson_classes lc set skipped_at = null
    where lc.lesson_id = lesson and lc.class_id = class;
  end if;
end;
$$;

revoke all on function
  public.start_lesson(uuid, uuid),
  public.end_lesson(uuid, uuid),
  public.skip_lesson(uuid, uuid, boolean)
from public;

grant execute on function
  public.start_lesson(uuid, uuid),
  public.end_lesson(uuid, uuid),
  public.skip_lesson(uuid, uuid, boolean)
to authenticated;
