-- Student chats and objective progress.

-- Students

select tests.act_as('student_a1');

select results_eq(
  $$ select profile_id from public.chat_messages $$,
  $$ values (tests.id('student_a1')) $$,
  'Students see only their own messages'
);

select results_eq(
  $$ select profile_id from public.objective_progress $$,
  $$ values (tests.id('student_a1')) $$,
  'Students see only their own progress'
);

-- Teachers

select tests.act_as('teacher_a');

select set_eq(
  $$ select profile_id from public.chat_messages $$,
  $$ values (tests.id('student_a1')), (tests.id('student_a2')) $$,
  'Teachers see messages from their own class only'
);

select set_eq(
  $$ select profile_id from public.objective_progress $$,
  $$ values (tests.id('student_a1')), (tests.id('student_a2')) $$,
  'Teachers see progress for their own class only'
);

-- Admin

select tests.act_as('admin');

select is(
  (select count(*)::int from public.chat_messages
   where profile_id in (select id from tests.fixtures))
  + (select count(*)::int from public.objective_progress
     where profile_id in (select id from tests.fixtures)),
  6,
  'The admin sees every message and progress record'
);
