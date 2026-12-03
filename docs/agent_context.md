# Ascend — Agent Context

- Steven tests on Windows (Command Prompt and GitHub Desktop). Give Windows-friendly commands. `.gitattributes` forces LF so Prettier passes there.
- Cloud sessions should use the "ascend" environment, which allows `ui.shadcn.com` for `shadcn add` and `supabase.com` for Supabase docs.
- Cloud sessions can't reach the Supabase database. Steven pushes migrations to dev (`supabase db push --remote`, linked to dev only) and runs `pnpm db:types`. To check migrations first, run a throwaway local Postgres that emulates Supabase's roles and `auth.uid()`, with pgTAP loaded from its SQL file (`apt-get install postgresql-16-pgtap` works). Grant `authenticated` usage on schema `extensions`, or pgTAP's functions aren't found after `tests.act_as()`.
- Supabase CLI v3 targets a local stack by default. Commands that reach a project need `--remote`.
- Create migrations one at a time with `supabase migration new`. Created in a fast loop, they can share a timestamp.
- Access rules use security definer helpers in `private` (`is_admin()`, `my_class_ids()` and others). Database tests use `tests.act_as()` and `tests.id()` from `_setup.sql`.
- Add new settings to `.env.example`.
- `agentRules: false` in `next.config.ts` stops `next dev` writing into AGENTS.md.
- The root layout reads the language cookie, so it sets `export const instant = false`. With `cacheComponents`, any other request data (cookies, headers) needs `<Suspense>` or the same opt-out, or the build fails.
- Khmer message text is a draft until a native speaker checks it before the pilot.
- The access token hook (`private.custom_access_token_hook`) is switched on per project in Authentication > Auth Hooks. Migrations don't carry that setting.
- Dev has test accounts `test.student`, `test.teacher` and `test.admin`. Steven has the passwords.
- Home school is planned (see product.md). Keep school-only behavior (network allowlist, daily sign-out, research) switchable per kind of school.
