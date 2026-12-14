-- Teachers starting, ending and skipping their class's lessons.

select tests.act_as('teacher_a');
select public.start_lesson(tests.id('lesson_b'), tests.id('class_a'));

select tests.act_as('admin');

select set_eq(
  $$ select lesson_id, class_id from public.lesson_classes
     where is_active and class_id in (tests.id('class_a'), tests.id('class_b')) $$,
  $$ values (tests.id('lesson_b'), tests.id('class_a')),
            (tests.id('lesson_deleted'), tests.id('class_b')) $$,
  'Starting a lesson ends the one running in that class, and only that class'
);

select tests.act_as('teacher_a');
select public.end_lesson(tests.id('lesson_b'), tests.id('class_a'));

select results_eq(
  $$ select is_active, ended_at is not null from public.lesson_classes
     where lesson_id = tests.id('lesson_b') and class_id = tests.id('class_a') $$,
  $$ values (false, true) $$,
  'Ending a lesson stops it and records when'
);

select throws_ok(
  $$ select public.start_lesson(tests.id('lesson_b'), tests.id('class_b')) $$,
  '42501', null,
  'Teachers cannot run another class''s lessons'
);
