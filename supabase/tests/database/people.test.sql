-- Schools, classes, profiles and class lists.

-- Students

select tests.act_as('student_a1');

select results_eq(
  $$ select profile_id from public.profiles $$,
  $$ values (tests.id('student_a1')) $$,
  'Students see only their own profile'
);

select results_eq(
  $$ select profile_id from public.profile_classes $$,
  $$ values (tests.id('student_a1')) $$,
  'Students see only their own class membership'
);

select results_eq(
  $$ select class_id from public.classes $$,
  $$ values (tests.id('class_a')) $$,
  'Students see only their own class'
);

select results_eq(
  $$ select school_id from public.schools $$,
  $$ values (tests.id('school_a')) $$,
  'Students see only their own school'
);

select throws_ok(
  $$ insert into public.schools (name) values ('New school') $$,
  '42501', null,
  'Students cannot create schools'
);

-- Teachers

select tests.act_as('teacher_a');

select set_eq(
  $$ select profile_id from public.profiles $$,
  $$ values (tests.id('teacher_a')), (tests.id('student_a1')), (tests.id('student_a2')) $$,
  'Teachers see profiles in their own class only'
);

select set_eq(
  $$ select profile_id from public.profile_classes $$,
  $$ values (tests.id('teacher_a')), (tests.id('student_a1')), (tests.id('student_a2')) $$,
  'Teachers see their own class list only'
);

select throws_ok(
  $$ insert into public.profile_classes (profile_id, class_id)
     values (tests.id('teacher_a'), tests.id('class_b')) $$,
  '42501', null,
  'Teachers cannot assign themselves to classes'
);

-- Admin

select tests.act_as('admin');

select is(
  (select count(*)::int from public.profiles
   where profile_id in (select id from tests.fixtures)),
  6,
  'The admin sees every profile'
);

select lives_ok(
  $$ insert into public.profile_classes (profile_id, class_id)
     values (tests.id('teacher_a'), tests.id('class_b')) $$,
  'The admin can assign classes'
);

-- Deleting. The admin area relies on the database refusing to delete a school
-- that still has classes, or a class that still has members.

reset role;
insert into tests.fixtures (name) values ('school_c'), ('class_c');
insert into public.schools (school_id, name)
values (tests.id('school_c'), 'School C');
insert into public.classes (class_id, school_id, name, grade)
values (tests.id('class_c'), tests.id('school_c'), 'Grade 7C', 7);
insert into public.profile_classes (profile_id, class_id)
values (tests.id('teacher_b'), tests.id('class_c'));

select tests.act_as('admin');

select throws_ok(
  $$ delete from public.schools where school_id = tests.id('school_c') $$,
  '23503', null,
  'A school with classes cannot be deleted'
);

select throws_ok(
  $$ delete from public.classes where class_id = tests.id('class_c') $$,
  '23503', null,
  'A class with members cannot be deleted'
);
