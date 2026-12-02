-- Research tests and questionnaires.

-- Students

select tests.act_as('student_a1');

select is_empty(
  $$ select form_id from public.forms
     union all select form_id from public.form_questions
     union all select question_id from public.questions
     union all select question_id from public.question_translations $$,
  'Students cannot see forms or questions'
);

select results_eq(
  $$ select class_id from public.form_classes $$,
  $$ values (tests.id('class_a')) $$,
  'Students see only their own class''s forms in progress'
);

-- Teachers

select tests.act_as('teacher_a');

select results_eq(
  $$ select question_id from public.question_translations
     where question_id = tests.id('question') $$,
  $$ values (tests.id('question')) $$,
  'Teachers can see questions'
);

select isnt_empty(
  $$ update public.form_classes set is_active = true
     where class_id = tests.id('class_a') returning 1 $$,
  'Teachers can start a form for their class'
);

select is_empty(
  $$ update public.form_classes set is_active = true
     where class_id = tests.id('class_b') returning 1 $$,
  'Teachers cannot start a form for another class'
);
