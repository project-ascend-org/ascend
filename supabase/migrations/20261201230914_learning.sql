-- Student chats and progress on each objective. Only the server writes them.

create table public.chat_messages (
  message_id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles on delete cascade,
  objective_id uuid not null references public.objectives,
  language_id text not null references public.languages,
  role text not null check (role in ('student', 'assistant')),
  content text not null,
  input_method text check (input_method in ('typed', 'voice')),
  created_at timestamptz not null default now()
);

-- A student's chat for one objective, in order.
create index chat_messages_profile_objective_idx
  on public.chat_messages (profile_id, objective_id, created_at);

create table public.objective_progress (
  profile_id uuid not null references public.profiles on delete cascade,
  objective_id uuid not null references public.objectives,
  completion real not null default 0 check (completion between 0 and 1),
  summary text,
  proficiency real check (proficiency between 0 and 1),
  completed_at timestamptz,
  quiz_answer text,
  quiz_score real check (quiz_score between 0 and 1),
  created_at timestamptz not null default now(),
  primary key (profile_id, objective_id)
);

create index objective_progress_objective_id_idx
  on public.objective_progress (objective_id);

-- Row-level security ----------------------------------------------------------
-- Read by the student, teachers of their classes and the admin.

alter table public.chat_messages enable row level security;
alter table public.objective_progress enable row level security;

grant select on public.chat_messages, public.objective_progress to authenticated;
grant select, insert, update, delete on
  public.chat_messages,
  public.objective_progress
to service_role;

create policy "admin reads" on public.chat_messages
  for select to authenticated
  using ((select private.is_admin()));
create policy "student and teachers read" on public.chat_messages
  for select to authenticated
  using (
    profile_id = (select auth.uid())
    or profile_id in (select private.taught_profile_ids())
  );

create policy "admin reads" on public.objective_progress
  for select to authenticated
  using ((select private.is_admin()));
create policy "student and teachers read" on public.objective_progress
  for select to authenticated
  using (
    profile_id = (select auth.uid())
    or profile_id in (select private.taught_profile_ids())
  );
