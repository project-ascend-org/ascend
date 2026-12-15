# Ascend — Architecture

## Overview

Ascend is a Next.js app hosted on Vercel, backed by Supabase (Postgres and Auth) in Singapore. All AI calls go from the server to the provider through the AI SDK, and scheduled jobs run from Supabase Cron.

## Stack

- Next.js (App Router) and TypeScript
- Supabase: Postgres, Auth, row-level security, Cron
- Supabase CLI for migrations (hand-written SQL)
- Vercel AI SDK with direct provider keys
- Gemini 3.5 Transcribe for student voice input (model set in env)
- Tailwind CSS and shadcn/ui (Radix)
- next-intl for interface text
- Zod for validation
- Vitest (unit tests) and pgTAP (database tests)
- GitHub Actions for CI
- Node 24, pnpm, ESLint, Prettier
- Gemini for curriculum translation (model set in env)

## Environments

- Two Supabase projects: dev and live. Local development and CI use dev. Vercel production uses live.
- The agent only ever uses dev credentials.
- Migrations are pushed to dev during a slice and applied to live automatically on merge to main (Supabase GitHub integration).
- Production runs at `app.projectascend.org`.

## Codemap

`app/` holds routes only. All other code lives in `components/` and `lib/`.

```
proxy.ts           session refresh, IP allowlist, role-based route protection
app/               routes: (student), (teacher), (admin), api/ for scheduled jobs
components/
  admin/           admin shell, forms, delete confirmations, curriculum editing, import and translation status
  sign-in/         sign-in page background drawings and their animations
  teacher/         teacher sidebar, Today cards, lesson start, end and skip, lesson lists
  ui/              shadcn components, the only place the UI library is imported
content/
  toolkit/         teacher toolkit articles, one Markdown file per article per language (en, km)
lib/
  admin/           admin reads and actions, account rules, account and curriculum CSV import, curriculum translation
  ai/              provider registry, models from env, translation, transcription, objective summary, classification
  auth/            credentials, sign-in and sign-out, role routing, session checks
  i18n/            language config, language choice, message loading
  supabase/        browser, server and admin database clients, generated types
  teacher/         teacher reads and actions, lesson status and next-lesson rules
  theme/           themes file, theme CSS, theme choice and cookie
messages/          interface text (en, km)
prompts/           AI prompts, one file per prompt
supabase/
  migrations/      schema changes, applied to live on merge
  tests/database/  pgTAP access tests
```

## Key flows

- **Lesson:** each learning objective has its own chat. When an objective completes, a summary of how the student did is stored, and the final chat uses those summaries as context.
- **Voice input:** students can speak instead of typing. The recording is transcribed on the server and placed in the message box to review before sending. Audio is never stored.
- **Accounts:** the admin creates every account. Users sign in with a username and password, with no email of their own. Each username maps to a placeholder email (`<username>@invalid.projectascend.org`). A Supabase Auth hook adds the user's role to their token, so the proxy routes by role without a database query.
- **Curriculum import:** the admin writes the curriculum in English, typed in or imported from CSV. New and changed English text is translated into each other language by AI. A translation that is missing or older than its English text is out of date and gets translated again. The admin can correct any translation by hand.
- **Teacher controls:** the teacher starts and ends their class's lessons, one at a time per class. The next lesson is the earliest in the class's grade that hasn't been started or skipped. A lesson holds either objectives or forms (a questionnaire, then a research test), and its forms run while it runs. Starting the end-of-lesson quiz locks students' chats until it ends.
- **Teacher analytics:** the dashboard reads the stored objective summaries. It never calls the AI.
- **Teacher toolkit:** guides are Markdown files in content/toolkit/, rendered in the teacher area.
- **Research classification:** student messages are submitted as a nightly batch, and results are collected on a later run.

## Invariants

- Every table has row-level security switched on and explicit grants in its migration.
- Schema changes happen only through migrations.
- The quiz and test lock is enforced on the server.
- Scheduled jobs are safe to run twice. Their routes skip the IP allowlist and are protected by a secret.
- Audio is never stored.
- Logs never contain student data: messages, transcripts, AI prompts, or any field from the student record, including usernames. Log the student ID instead.
- Interface text comes from translation files, never hard-coded.
- Model names come from env, never hard-coded.
- AI prompts live in `prompts/`, one file per prompt. Code fills in placeholders and never contains prompt text.
- Only `components/ui/` imports the UI library. Everything else uses those components. ESLint enforces this.
- Tables in research and private are accessed only by server code. private also holds the helper functions that access rules use.
- Every page in a role's area calls `requireRole()`. The proxy's role check is only a first pass.

## Decisions

- **No ORM.** Schema changes are hand-written SQL migrations through the Supabase CLI.
- **No Docker.** Development and database tests run against the dev project. Database tests use pgTAP through psql, not `supabase start` or `supabase test db`, so the project works on any laptop.
- **No end-to-end tests.** Unit and database tests only. Full journeys are tested manually each slice, which keeps CI fast.
