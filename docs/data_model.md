# Ascend — Data Model

## Schemas

- `public`: data users see and change, through row-level security.
- `research`: research data. Server code only.
- `private`: operational internals. Server code only.

## Conventions

- Primary key is `<singular>_id`. Foreign keys keep the same name.
- Columns are nullable unless notes say not null. Primary keys are always not null.
- Fixed values: text with a check constraint, not enums. Lists: `jsonb`.
- Content is soft-deleted (`deleted_at`). People are hard-deleted, cascading into `research`.
- The admin reads every public table and writes every one not marked server only.
- Soft-deleted rows are visible only to the admin.
- Soft-deleting a subject, module or lesson soft-deletes everything inside it.
- English is the source for content translations. A translation older than its English row (`updated_at`) is out of date.

## Tables

### languages (public)

| Column | Type | Notes |
|---|---|---|
| language_id | text | PK. Language code (`en`, `km`) |
| name | text | not null. In its own language |
| created_at | timestamptz | not null, default now() |

Read: all signed-in users. Write: admin.

### schools (public)

| Column | Type | Notes |
|---|---|---|
| school_id | uuid | PK |
| name | text | not null |
| time_zone | text | not null, default 'Asia/Phnom_Penh'. IANA name |
| created_at | timestamptz | not null, default now() |

Read: members of its classes. Write: admin.

### classes (public)

| Column | Type | Notes |
|---|---|---|
| class_id | uuid | PK |
| school_id | uuid | not null, FK schools |
| name | text | not null. e.g. "Grade 11A" |
| grade | smallint | not null, check 7–12 |
| created_at | timestamptz | not null, default now() |

Read: members of the class. Write: admin.

### profiles (public)

| Column | Type | Notes |
|---|---|---|
| profile_id | uuid | PK, FK auth.users, cascade delete |
| username | text | not null, unique. Sign-in name |
| full_name | text | not null |
| role | text | not null, check (student, teacher, admin) |
| language_id | text | not null, FK languages, default 'km' |
| theme | text | Theme id from `lib/theme/themes.json`. Null means the default theme |
| example_preferences | text | Students only |
| delivery_preferences | text | Students only |
| created_at | timestamptz | not null, default now() |

Read: self, teachers of the user's classes, admin. Supabase Auth reads `profile_id` and `role` for the access token hook. Write: server only.

### profile_classes (public)

| Column | Type | Notes |
|---|---|---|
| profile_id | uuid | PK (with class_id), FK profiles, cascade delete |
| class_id | uuid | PK (with profile_id), FK classes, no cascade |
| created_at | timestamptz | not null, default now() |

Read: self, teachers of the class, admin. Write: admin.

### subjects (public)

| Column | Type | Notes |
|---|---|---|
| subject_id | uuid | PK |
| position | smallint | not null, default 0. Order among subjects |
| created_at | timestamptz | not null, default now() |
| deleted_at | timestamptz | |

Read: all signed-in users. Write: admin.

### subject_translations (public)

| Column | Type | Notes |
|---|---|---|
| subject_id | uuid | PK (with language_id), FK subjects |
| language_id | text | PK (with subject_id), FK languages |
| name | text | not null. e.g. "Mathematics" |
| updated_at | timestamptz | not null, default now(). Changes only when the text changes |

Read and write: same as `subjects`.

### modules (public)

| Column | Type | Notes |
|---|---|---|
| module_id | uuid | PK |
| subject_id | uuid | not null, FK subjects |
| grade | smallint | not null, check 7–12 |
| position | smallint | not null. Order within subject and grade |
| created_at | timestamptz | not null, default now() |
| deleted_at | timestamptz | |

Read: all signed-in users. Write: admin.

### module_translations (public)

| Column | Type | Notes |
|---|---|---|
| module_id | uuid | PK (with language_id), FK modules |
| language_id | text | PK (with module_id), FK languages |
| name | text | not null |
| description | text | |
| updated_at | timestamptz | not null, default now(). Changes only when the text changes |

Read and write: same as `modules`.

### lessons (public)

| Column | Type | Notes |
|---|---|---|
| lesson_id | uuid | PK |
| module_id | uuid | not null, FK modules |
| position | smallint | not null. Order within module |
| created_at | timestamptz | not null, default now() |
| deleted_at | timestamptz | |

Read: teachers (all), students (lessons active in their classes). Write: admin.

### lesson_translations (public)

| Column | Type | Notes |
|---|---|---|
| lesson_id | uuid | PK (with language_id), FK lessons |
| language_id | text | PK (with lesson_id), FK languages |
| name | text | not null |
| description | text | |
| updated_at | timestamptz | not null, default now(). Changes only when the text changes |

Read and write: same as `lessons`.

### lesson_classes (public)

| Column | Type | Notes |
|---|---|---|
| lesson_id | uuid | PK (with class_id), FK lessons |
| class_id | uuid | PK (with lesson_id), FK classes |
| is_active | boolean | not null, default false. Lesson running in the class. One per class |
| quiz_active | boolean | not null, default false. End-of-lesson quiz in progress |
| started_at | timestamptz | When the class first started the lesson |
| ended_at | timestamptz | When the lesson last ended |
| skipped_at | timestamptz | When the class skipped the lesson before starting it |
| created_at | timestamptz | not null, default now() |

Read: members of the class. Write: teachers of the class (add rows, switch `is_active` and `quiz_active`, set the timestamps), admin.

### objectives (public)

| Column | Type | Notes |
|---|---|---|
| objective_id | uuid | PK |
| lesson_id | uuid | not null, FK lessons |
| position | smallint | not null. Order within the lesson |
| is_wrap_up | boolean | not null, default false. One per lesson |
| created_at | timestamptz | not null, default now() |
| deleted_at | timestamptz | |

Read: teachers, admin. Write: admin.

### objective_translations (public)

| Column | Type | Notes |
|---|---|---|
| objective_id | uuid | PK (with language_id), FK objectives |
| language_id | text | PK (with objective_id), FK languages |
| name | text | not null |
| statement | text | not null |
| success_criteria | jsonb | not null. List |
| common_mistakes | jsonb | List |
| question | text | End-of-lesson quiz question |
| marking_guide | text | |
| updated_at | timestamptz | not null, default now(). Changes only when the text changes |

Read and write: same as `objectives`.

### chat_messages (public)

| Column | Type | Notes |
|---|---|---|
| message_id | uuid | PK |
| profile_id | uuid | not null, FK profiles, cascade delete |
| objective_id | uuid | not null, FK objectives |
| language_id | text | not null, FK languages |
| role | text | not null, check (student, assistant) |
| content | text | not null |
| input_method | text | check (typed, voice). Student messages only |
| created_at | timestamptz | not null, default now() |

Read: the student, teachers of their classes. Write: server only.

### message_classifications (research)

| Column | Type | Notes |
|---|---|---|
| message_id | uuid | PK, FK chat_messages, cascade delete |
| sel | smallint | not null, check 0–6 |
| relevance | text | not null, check (on_topic, adjacent, off_topic) |
| flag | text | check (social, refusal, punt, echo) |
| created_at | timestamptz | not null, default now() |

Read and write: server only.

### objective_progress (public)

| Column | Type | Notes |
|---|---|---|
| profile_id | uuid | PK (with objective_id), FK profiles, cascade delete |
| objective_id | uuid | PK (with profile_id), FK objectives |
| completion | real | not null, default 0, check 0–1 |
| summary | text | How well the student met the success criteria |
| proficiency | real | check 0–1. Research only |
| completed_at | timestamptz | |
| quiz_answer | text | |
| quiz_score | real | check 0–1 |
| created_at | timestamptz | not null, default now() |

Read: the student, teachers of their classes. Write: server only.

### forms (public)

| Column | Type | Notes |
|---|---|---|
| form_id | uuid | PK |
| form_type | text | not null, check (research_test, questionnaire) |
| name | text | not null. e.g. "Research test 1" |
| created_at | timestamptz | not null, default now() |
| deleted_at | timestamptz | |

Read: teachers, admin. Write: admin.

### form_classes (public)

| Column | Type | Notes |
|---|---|---|
| form_id | uuid | PK (with class_id), FK forms |
| class_id | uuid | PK (with form_id), FK classes |
| is_active | boolean | not null, default false. Form in progress for the class |
| created_at | timestamptz | not null, default now() |

Read: members of the class. Write: teachers of the class (add rows, switch `is_active`), admin.

### questions (public)

| Column | Type | Notes |
|---|---|---|
| question_id | uuid | PK |
| form_type | text | not null, check (research_test, questionnaire) |
| question_type | text | not null, check (multiple_choice, likert, open) |
| correct_option | smallint | check 1–4. Multiple choice only |
| created_at | timestamptz | not null, default now() |

Read: teachers, admin. Write: admin.

### form_questions (public)

| Column | Type | Notes |
|---|---|---|
| form_id | uuid | PK (with question_id), FK forms |
| question_id | uuid | PK (with form_id), FK questions |
| position | smallint | not null. Order within the form |

Read and write: same as `forms`.

### question_translations (public)

| Column | Type | Notes |
|---|---|---|
| question_id | uuid | PK (with language_id), FK questions |
| language_id | text | PK (with question_id), FK languages |
| question | text | not null |
| options | jsonb | List. Multiple choice only |

Read and write: same as `questions`.

### form_answers (research)

| Column | Type | Notes |
|---|---|---|
| profile_id | uuid | PK (with form_id, question_id), FK profiles, cascade delete |
| form_id | uuid | PK, FK forms |
| question_id | uuid | PK, FK questions |
| answer | text | not null. Option number, Likert value, or free text |
| created_at | timestamptz | not null, default now() |

Read and write: server only.

### research_consents (research)

| Column | Type | Notes |
|---|---|---|
| profile_id | uuid | PK, FK profiles, cascade delete |
| consented | boolean | not null |
| recorded_at | timestamptz | not null, default now() |

Read and write: server only.

### class_study_groups (research)

| Column | Type | Notes |
|---|---|---|
| class_id | uuid | PK, FK classes |
| study_group | text | not null, check (intervention, control) |
| created_at | timestamptz | not null, default now() |

Read and write: server only.

### allowed_ips (private)

| Column | Type | Notes |
|---|---|---|
| allowed_ip_id | uuid | PK |
| school_id | uuid | FK schools, cascade delete. Null for entries not tied to a school |
| ip_address | inet | not null. Single address or range |
| label | text | e.g. "Steven, Phnom Penh office" |
| created_at | timestamptz | not null, default now() |

Read and write: server only.

## Functions

They run with the caller's rights, so access rules still apply.

| Function | Who | Does |
|---|---|---|
| `apply_curriculum_import(changes jsonb)` | Admin | Writes a checked curriculum import in one transaction |
| `reorder_curriculum(kind text, ids uuid[])` | Admin | Sets the order of subjects, modules, lessons or objectives |
| `stale_curriculum_translations()` | Admin | Lists translations that are missing or older than their English text |
| `start_lesson(lesson uuid, class uuid)` | Class's teachers, admin | Starts a lesson for a class and ends any other lesson running there |
| `end_lesson(lesson uuid, class uuid)` | Class's teachers, admin | Ends a running lesson |
| `skip_lesson(lesson uuid, class uuid, skipped boolean)` | Class's teachers, admin | Skips a lesson the class hasn't started, or takes the skip back |