-- Subjects, modules, lessons and objectives, and which lessons each class
-- can access.

-- Students

select tests.act_as('student_a1');

select ok(
  exists (select 1 from public.subjects where subject_id = tests.id('subject'))
    and exists (select 1 from public.modules where module_id = tests.id('module')),
  'Signed-in users can see subjects and modules'
);

select results_eq(
  $$ select lesson_id from public.lessons $$,
  $$ values (tests.id('lesson_active')) $$,
  'Students see only lessons active in their class'
);

select results_eq(
  $$ select lesson_id from public.lesson_translations $$,
  $$ values (tests.id('lesson_active')) $$,
  'Students see translations only for lessons they can see'
);

select is_empty(
  $$ select objective_id from public.objectives
     union all
     select objective_id from public.objective_translations $$,
  'Students cannot see objectives'
);

select is_empty(
  $$ update public.lesson_classes set quiz_active = true returning 1 $$,
  'Students cannot start a quiz'
);

-- Teachers

select tests.act_as('teacher_a');

select set_eq(
  $$ select lesson_id from public.lessons
     where lesson_id in (select id from tests.fixtures) $$,
  $$ values (tests.id('lesson_active')), (tests.id('lesson_inactive')), (tests.id('lesson_b')) $$,
  'Teachers see all lessons except deleted ones'
);

select results_eq(
  $$ select objective_id from public.objective_translations
     where objective_id = tests.id('objective') $$,
  $$ values (tests.id('objective')) $$,
  'Teachers can see objectives'
);

select isnt_empty(
  $$ update public.lesson_classes set is_active = true, quiz_active = true
     where lesson_id = tests.id('lesson_inactive') returning 1 $$,
  'Teachers can open a lesson and start its quiz for their class'
);

select is_empty(
  $$ update public.lesson_classes set quiz_active = true
     where class_id = tests.id('class_b') returning 1 $$,
  'Teachers cannot change another class''s lessons'
);

select lives_ok(
  $$ insert into public.lesson_classes (lesson_id, class_id)
     values (tests.id('lesson_b'), tests.id('class_a')) $$,
  'Teachers can add a lesson to their class'
);

select throws_ok(
  $$ insert into public.lesson_classes (lesson_id, class_id)
     values (tests.id('lesson_inactive'), tests.id('class_b')) $$,
  '42501', null,
  'Teachers cannot add a lesson to another class'
);

select throws_ok(
  $$ update public.lesson_classes set lesson_id = tests.id('lesson_b')
     where lesson_id = tests.id('lesson_active') $$,
  '42501', null,
  'Teachers can only switch a lesson and its quiz on and off'
);

select throws_ok(
  $$ insert into public.lessons (module_id, position) values (tests.id('module'), 5) $$,
  '42501', null,
  'Teachers cannot create lessons'
);

-- Admin

select tests.act_as('admin');

select lives_ok(
  $$ insert into public.lessons (module_id, position) values (tests.id('module'), 5) $$,
  'The admin can create lessons'
);

select throws_ok(
  $$ insert into public.objectives (lesson_id, position, is_wrap_up)
     values (tests.id('lesson_active'), 2, true) $$,
  '23505', null,
  'A lesson has at most one wrap-up objective'
);
