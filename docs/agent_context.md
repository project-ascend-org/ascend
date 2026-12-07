# Ascend — Agent Context

- Steven tests on Windows (Command Prompt and GitHub Desktop). Give Windows-friendly commands. `.gitattributes` forces LF so Prettier passes there.
- Cloud sessions should use the "ascend" environment, which allows `ui.shadcn.com` for `shadcn add` and `supabase.com` for Supabase docs.
- Cloud sessions can't reach the Supabase database. Steven pushes migrations to dev (`supabase db push --remote`, linked to dev only) and runs `pnpm db:types`. To check migrations first, run a throwaway local Postgres that emulates Supabase's roles and `auth.uid()`, with pgTAP loaded from its SQL file (`apt-get install postgresql-16-pgtap` works). Grant `authenticated` usage on schema `extensions`, or pgTAP's functions aren't found after `tests.act_as()`.
- Supabase CLI v3 targets a local stack by default. Commands that reach a project need `--remote`.
- Create migrations one at a time with `supabase migration new`. Created in a fast loop, they can share a timestamp.
- Access rules use security definer helpers in `private` (`is_admin()`, `my_class_ids()` and others). Database tests use `tests.act_as()` and `tests.id()` from `_setup.sql`.
- Add new settings to `.env.example`.
- `agentRules: false` in `next.config.ts` stops `next dev` writing into AGENTS.md.
- The root layout reads the language and theme cookies, so it sets `export const instant = false`. With `cacheComponents`, any other request data (cookies, headers) needs `<Suspense>` or the same opt-out, or the build fails.
- The server Supabase client awaits `connection()` first. Reading the session calls `Date.now()`, which Next.js refuses while prerendering.
- Themes are CSS variables built from `lib/theme/themes.json`. Use Tailwind's color tokens (`bg-primary`, `text-muted-foreground`), never fixed colors, so every theme works.
- CSS modules don't work: the Tailwind rule in `next.config.ts` loads every `.css` file as global CSS. Write global CSS with prefixed class names, as in `components/sign-in/doodles.css`.
- Khmer message text is a draft until a native speaker checks it before the pilot.
- The access token hook (`private.custom_access_token_hook`) is switched on per project in Authentication > Auth Hooks. Migrations don't carry that setting.
- Dev has test accounts `test.student`, `test.teacher` and `test.admin`. Steven has the passwords.
- Home school is planned (roadmap block 9) and may get its own database, so add nothing for it until then. Build school-only behavior so it could later depend on the kind of school: the network allowlist, research, and the daily sign-out (a nightly job, not Supabase's project-wide session limit). Sketch so far: a family is a school, each child a class of one with a hidden sign-in that's easy to switch between, and the parent a teacher whose controls need their password.
- Lessons may later hold more than objective chats: tests and questionnaires as kinds of lesson (decide when Pilot ready is planned), and class-wide AI-made wrap-up lessons built from the class's past objective summaries. Don't assume every lesson is admin-written with objectives and a chat.
- Curriculum is designed in a separate Claude workflow outside the app, then imported or typed in by the admin. Keep the import format easy for that workflow to produce.
