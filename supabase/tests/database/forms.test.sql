-- Research tests and questionnaires. The inactive lesson holds the forms.

-- Students

select tests.act_as('student_a1');

select is_empty(
  $$ select form_id from public.forms $$,
  'Students cannot see the forms of a lesson not running in their class'
);

select tests.act_as('teacher_a');
select public.start_lesson(tests.id('lesson_inactive'), tests.id('class_a'));
select tests.act_as('student_a1');

select results_eq(
  $$ select form_id from public.forms $$,
  $$ values (tests.id('form')) $$,
  'Students see the forms of a lesson running in their class'
);

select is_empty(
  $$ select question_id from public.questions
     union all select question_id from public.question_translations $$,
  'Students cannot see questions'
);

-- What a lesson holds

select tests.act_as('admin');

select throws_ok(
  $$ insert into public.forms (lesson_id, form_type)
     values (tests.id('lesson_inactive'), 'research_test') $$,
  '23505', null,
  'A lesson holds at most one form of each type'
);

select throws_ok(
  $$ insert into public.objectives (lesson_id, position)
     values (tests.id('lesson_inactive'), 1) $$,
  '23514', null,
  'A lesson with forms cannot hold objectives'
);

select throws_ok(
  $$ insert into public.forms (lesson_id, form_type)
     values (tests.id('lesson_active'), 'questionnaire') $$,
  '23514', null,
  'A lesson with objectives cannot hold forms'
);
