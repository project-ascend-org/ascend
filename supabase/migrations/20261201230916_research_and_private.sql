-- Research data and operational internals. Server code only: row-level
-- security is on with no policies, and only service_role has grants.

-- Research --------------------------------------------------------------------

create table research.message_classifications (
  message_id uuid primary key references public.chat_messages on delete cascade,
  sel smallint not null check (sel between 0 and 6),
  relevance text not null check (relevance in ('on_topic', 'adjacent', 'off_topic')),
  flag text check (flag in ('social', 'refusal', 'punt', 'echo')),
  created_at timestamptz not null default now()
);

create table research.form_answers (
  profile_id uuid not null references public.profiles on delete cascade,
  form_id uuid not null references public.forms,
  question_id uuid not null references public.questions,
  answer text not null,
  created_at timestamptz not null default now(),
  primary key (profile_id, form_id, question_id)
);

create table research.research_consents (
  profile_id uuid primary key references public.profiles on delete cascade,
  consented boolean not null,
  recorded_at timestamptz not null default now()
);

create table research.class_study_groups (
  class_id uuid primary key references public.classes,
  study_group text not null check (study_group in ('intervention', 'control')),
  created_at timestamptz not null default now()
);

-- Private ---------------------------------------------------------------------

create table private.allowed_ips (
  allowed_ip_id uuid primary key default gen_random_uuid(),
  school_id uuid references public.schools on delete cascade,
  ip_address inet not null,
  label text,
  created_at timestamptz not null default now()
);

create index allowed_ips_school_id_idx on private.allowed_ips (school_id);

-- Row-level security ----------------------------------------------------------

alter table research.message_classifications enable row level security;
alter table research.form_answers enable row level security;
alter table research.research_consents enable row level security;
alter table research.class_study_groups enable row level security;
alter table private.allowed_ips enable row level security;

grant select, insert, update, delete on
  research.message_classifications,
  research.form_answers,
  research.research_consents,
  research.class_study_groups,
  private.allowed_ips
to service_role;
