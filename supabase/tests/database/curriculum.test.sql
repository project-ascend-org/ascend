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

select tests.act_as('student_b1');

select is_empty(
  $$ select lesson_id from public.lessons $$,
  'Students cannot see a deleted lesson, even while it is running'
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
     where lesson_id = tests.id('lesson_active') returning 1 $$,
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

-- Translations

select tests.act_as('admin');

insert into public.lesson_translations (lesson_id, language_id, name, updated_at) values
  (tests.id('lesson_active'), 'km', 'Old translation', now() - interval '1 hour'),
  (tests.id('lesson_inactive'), 'km', 'Current translation', now());

select set_eq(
  $$ select kind, item_id from public.stale_curriculum_translations()
     where language_id = 'km' and item_id in (select id from tests.fixtures) $$,
  $$ values
       ('lesson', tests.id('lesson_active')),
       ('lesson', tests.id('lesson_b')),
       ('objective', tests.id('objective')) $$,
  'Translations that are missing or older than their English need translating, except for deleted items'
);

update public.lesson_translations set name = name
where lesson_id = tests.id('lesson_active') and language_id = 'km';

select is(
  (select updated_at from public.lesson_translations
   where lesson_id = tests.id('lesson_active') and language_id = 'km'),
  now() - interval '1 hour',
  'Saving a translation without changing it keeps its timestamp'
);

update public.lesson_translations set name = 'New translation'
where lesson_id = tests.id('lesson_active') and language_id = 'km';

select is(
  (select updated_at from public.lesson_translations
   where lesson_id = tests.id('lesson_active') and language_id = 'km'),
  now(),
  'Changing a translation updates its timestamp'
);

-- Import and order

reset role;
insert into tests.fixtures (name) values
  ('new_subject'), ('new_module'), ('new_lesson'), ('new_objective');

select tests.act_as('teacher_a');

select throws_ok(
  $$ select public.apply_curriculum_import('{}') $$,
  '42501', null,
  'Only the admin can import curriculum'
);

select throws_ok(
  $$ select public.reorder_curriculum('lessons', array[tests.id('lesson_b')]) $$,
  '42501', null,
  'Only the admin can reorder curriculum'
);

select tests.act_as('admin');

select public.apply_curriculum_import(
  jsonb_build_object(
    'subjects', jsonb_build_array(jsonb_build_object(
      'subject_id', tests.id('new_subject'), 'position', 2, 'name', 'Wellbeing')),
    'modules', jsonb_build_array(jsonb_build_object(
      'module_id', tests.id('new_module'), 'subject_id', tests.id('new_subject'),
      'grade', 7, 'position', 1, 'name', 'Managing stress')),
    'lessons', jsonb_build_array(jsonb_build_object(
      'lesson_id', tests.id('new_lesson'), 'module_id', tests.id('new_module'),
      'position', 1, 'name', 'Breathing and stress')),
    'objectives', jsonb_build_array(
      jsonb_build_object(
        'objective_id', tests.id('objective'), 'lesson_id', tests.id('lesson_active'),
        'position', 1, 'is_wrap_up', false, 'name', 'Objective',
        'statement', 'Statement', 'success_criteria', '[]'::jsonb),
      jsonb_build_object(
        'objective_id', tests.id('new_objective'), 'lesson_id', tests.id('lesson_active'),
        'position', 2, 'is_wrap_up', true, 'name', 'Wrap-up',
        'statement', 'Connect the ideas', 'success_criteria', '["Links each idea"]'::jsonb)),
    'removed', jsonb_build_object('lessons', jsonb_build_array(tests.id('lesson_b')))
  )
);

select results_eq(
  $$ select objective_id, position, is_wrap_up from public.objectives
     where lesson_id = tests.id('lesson_active') and deleted_at is null
     order by position $$,
  $$ values (tests.id('objective'), 1::smallint, false),
            (tests.id('new_objective'), 2::smallint, true) $$,
  'An import places objectives in its order and can move the wrap-up'
);

select ok(
  exists (select 1 from public.subject_translations
          where subject_id = tests.id('new_subject') and language_id = 'en' and name = 'Wellbeing')
    and exists (select 1 from public.lessons
                where lesson_id = tests.id('new_lesson') and module_id = tests.id('new_module'))
    and (select deleted_at is not null from public.lessons where lesson_id = tests.id('lesson_b')),
  'An import adds new items and removes the ones it lists'
);

select public.reorder_curriculum(
  'lessons', array[tests.id('lesson_inactive'), tests.id('lesson_active')]
);

select results_eq(
  $$ select lesson_id, position from public.lessons
     where lesson_id in (tests.id('lesson_active'), tests.id('lesson_inactive'))
     order by position $$,
  $$ values (tests.id('lesson_inactive'), 1::smallint),
            (tests.id('lesson_active'), 2::smallint) $$,
  'The admin can reorder lessons'
);

-- Deleting

update public.subjects set deleted_at = now() where subject_id = tests.id('subject');

select tests.act_as('teacher_a');

select is_empty(
  $$ select subject_id from public.subjects where subject_id = tests.id('subject')
     union all
     select module_id from public.modules where subject_id = tests.id('subject')
     union all
     select lesson_id from public.lessons where module_id = tests.id('module')
     union all
     select objective_id from public.objectives where lesson_id = tests.id('lesson_active')
     union all
     select form_id from public.forms where lesson_id = tests.id('lesson_inactive') $$,
  'Deleting a subject hides its modules, lessons, objectives and forms'
);
