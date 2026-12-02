-- The custom access token hook that puts each user's role in their token.

insert into tests.fixtures (name) values ('no_profile');
insert into auth.users (id) select tests.id('no_profile');

create function tests.hook_claims(fixture text)
returns jsonb
language sql
as $$
  select private.custom_access_token_hook(
    jsonb_build_object(
      'user_id', tests.id(fixture),
      'claims', jsonb_build_object(
        'sub', tests.id(fixture),
        'role', 'authenticated',
        'aal', 'aal1'
      ),
      'authentication_method', 'password'
    )
  ) -> 'claims';
$$;

select results_eq(
  $$ select tests.hook_claims(f) ->> 'user_role'
     from unnest(array['student_a1', 'teacher_a', 'admin']) as f $$,
  $$ values ('student'), ('teacher'), ('admin') $$,
  'The hook adds each user''s role to their token'
);

select is(
  tests.hook_claims('no_profile'),
  jsonb_build_object(
    'sub', tests.id('no_profile'),
    'role', 'authenticated',
    'aal', 'aal1'
  ),
  'The hook adds no role for a user without a profile and keeps other claims'
);

select ok(
  has_function_privilege('supabase_auth_admin', 'private.custom_access_token_hook(jsonb)', 'execute')
  and not has_function_privilege('authenticated', 'private.custom_access_token_hook(jsonb)', 'execute')
  and not has_function_privilege('anon', 'private.custom_access_token_hook(jsonb)', 'execute'),
  'Only Supabase Auth can run the hook'
);

select ok(
  has_column_privilege('supabase_auth_admin', 'public.profiles', 'role', 'select')
  and not has_column_privilege('supabase_auth_admin', 'public.profiles', 'username', 'select')
  and not has_column_privilege('supabase_auth_admin', 'public.profiles', 'full_name', 'select'),
  'Supabase Auth reads roles but no personal details'
);
