-- Shared setup for every database test file. The runner wraps it and one
-- test file in a single transaction that rolls back, so nothing persists.

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select no_plan();

-- Helpers ---------------------------------------------------------------------

create schema tests;
grant usage on schema tests to anon, authenticated;

-- Named fixture ids, so tests read as tests.id('student_a1').
create table tests.fixtures (
  name text primary key,
  id uuid not null default gen_random_uuid()
);
grant select on tests.fixtures to anon, authenticated;

create function tests.id(fixture text)
returns uuid
language sql
stable
as $$
  select id from tests.fixtures where name = fixture;
$$;

-- Run the following statements as a signed-in fixture user.
create function tests.act_as(fixture text)
returns void
language plpgsql
as $$
begin
  reset role;
  perform set_config(
    'request.jwt.claims',
    json_build_object('sub', tests.id(fixture), 'role', 'authenticated')::text,
    true
  );
  set local role authenticated;
end;
$$;

-- Run the following statements as a signed-out visitor.
create function tests.act_as_anon()
returns void
language plpgsql
as $$
begin
  reset role;
  perform set_config('request.jwt.claims', '{"role": "anon"}', true);
  set local role anon;
end;
$$;

-- Fixtures --------------------------------------------------------------------
-- Two schools with one class each. Class A has teacher_a, student_a1 and
-- student_a2. Class B has teacher_b and student_b1. The admin has no class.

insert into tests.fixtures (name) values
  ('admin'), ('teacher_a'), ('teacher_b'),
  ('student_a1'), ('student_a2'), ('student_b1'),
  ('school_a'), ('school_b'), ('class_a'), ('class_b'),
  ('subject'), ('module'),
  ('lesson_active'), ('lesson_inactive'), ('lesson_deleted'), ('lesson_b'),
  ('objective'), ('form'), ('question');

insert into auth.users (id)
select id from tests.fixtures
where name in ('admin', 'teacher_a', 'teacher_b', 'student_a1', 'student_a2', 'student_b1');

insert into public.profiles (profile_id, username, full_name, role) values
  (tests.id('admin'), 'pgtap_admin', 'Admin', 'admin'),
  (tests.id('teacher_a'), 'pgtap_teacher_a', 'Teacher A', 'teacher'),
  (tests.id('teacher_b'), 'pgtap_teacher_b', 'Teacher B', 'teacher'),
  (tests.id('student_a1'), 'pgtap_student_a1', 'Student A1', 'student'),
  (tests.id('student_a2'), 'pgtap_student_a2', 'Student A2', 'student'),
  (tests.id('student_b1'), 'pgtap_student_b1', 'Student B1', 'student');

insert into public.schools (school_id, name) values
  (tests.id('school_a'), 'School A'),
  (tests.id('school_b'), 'School B');

insert into public.classes (class_id, school_id, name, grade) values
  (tests.id('class_a'), tests.id('school_a'), 'Grade 10A', 10),
  (tests.id('class_b'), tests.id('school_b'), 'Grade 10B', 10);

insert into public.profile_classes (profile_id, class_id) values
  (tests.id('teacher_a'), tests.id('class_a')),
  (tests.id('student_a1'), tests.id('class_a')),
  (tests.id('student_a2'), tests.id('class_a')),
  (tests.id('teacher_b'), tests.id('class_b')),
  (tests.id('student_b1'), tests.id('class_b'));

insert into public.subjects (subject_id) values (tests.id('subject'));

insert into public.modules (module_id, subject_id, grade, position)
values (tests.id('module'), tests.id('subject'), 10, 1);

insert into public.lessons (lesson_id, module_id, position, deleted_at) values
  (tests.id('lesson_active'), tests.id('module'), 1, null),
  (tests.id('lesson_inactive'), tests.id('module'), 2, null),
  (tests.id('lesson_deleted'), tests.id('module'), 3, now()),
  (tests.id('lesson_b'), tests.id('module'), 4, null);

insert into public.lesson_translations (lesson_id, language_id, name)
select id, 'en', name from tests.fixtures where name like 'lesson_%';

-- A class runs one lesson at a time. Class B's running lesson was deleted
-- after it started.
insert into public.lesson_classes (lesson_id, class_id, is_active) values
  (tests.id('lesson_active'), tests.id('class_a'), true),
  (tests.id('lesson_inactive'), tests.id('class_a'), false),
  (tests.id('lesson_deleted'), tests.id('class_b'), true),
  (tests.id('lesson_b'), tests.id('class_b'), false);

insert into public.objectives (objective_id, lesson_id, position, is_wrap_up)
values (tests.id('objective'), tests.id('lesson_active'), 1, true);

insert into public.objective_translations
  (objective_id, language_id, name, statement, success_criteria)
values (tests.id('objective'), 'en', 'Objective', 'Statement', '[]');

insert into public.chat_messages (profile_id, objective_id, language_id, role, content)
select tests.id(student), tests.id('objective'), 'en', 'student', 'Hello'
from unnest(array['student_a1', 'student_a2', 'student_b1']) as student;

insert into public.objective_progress (profile_id, objective_id)
select tests.id(student), tests.id('objective')
from unnest(array['student_a1', 'student_a2', 'student_b1']) as student;

insert into public.forms (form_id, form_type, name)
values (tests.id('form'), 'research_test', 'Research test 1');

insert into public.form_classes (form_id, class_id) values
  (tests.id('form'), tests.id('class_a')),
  (tests.id('form'), tests.id('class_b'));

insert into public.questions (question_id, form_type, question_type, correct_option)
values (tests.id('question'), 'research_test', 'multiple_choice', 1);

insert into public.form_questions (form_id, question_id, position)
values (tests.id('form'), tests.id('question'), 1);

insert into public.question_translations (question_id, language_id, question, options)
values (tests.id('question'), 'en', 'Question', '["A", "B", "C", "D"]');
