-- Rules that hold for every table, including ones added later.

select is_empty(
  $$
    select n.nspname || '.' || c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname in ('public', 'research', 'private')
      and c.relkind in ('r', 'p')
      and not c.relrowsecurity
  $$,
  'Row-level security is on for every table'
);

select is_empty(
  $$
    select n.nspname || '.' || c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname in ('public', 'research', 'private')
      and c.relkind in ('r', 'p', 'v', 'm')
      and (
        has_table_privilege('anon', c.oid, 'select, insert, update, delete, truncate, references, trigger')
        or has_any_column_privilege('anon', c.oid, 'select, insert, update, references')
      )
  $$,
  'Signed-out visitors have no access to any table'
);

select is_empty(
  $$
    select n.nspname || '.' || c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname in ('research', 'private')
      and c.relkind in ('r', 'p', 'v', 'm')
      and (
        has_table_privilege('authenticated', c.oid, 'select, insert, update, delete, truncate, references, trigger')
        or has_any_column_privilege('authenticated', c.oid, 'select, insert, update, references')
      )
  $$,
  'Signed-in users have no access to research or private tables'
);

select ok(
  not has_schema_privilege('anon', 'private', 'usage')
    and not has_schema_privilege('anon', 'research', 'usage')
    and not has_schema_privilege('authenticated', 'research', 'usage'),
  'Only server code can use the research schema, and signed-out visitors cannot use private'
);

select is_empty(
  $$
    select c.relname
    from pg_class c
    where c.oid in (
        'public.profiles'::regclass,
        'public.chat_messages'::regclass,
        'public.objective_progress'::regclass
      )
      and (
        has_table_privilege('authenticated', c.oid, 'insert, update, delete, truncate')
        or has_any_column_privilege('authenticated', c.oid, 'insert, update')
      )
  $$,
  'Signed-in users cannot write tables that only the server writes'
);

select set_has(
  $$ select language_id from public.languages $$,
  $$ values ('en'), ('km') $$,
  'Languages include English and Khmer'
);
