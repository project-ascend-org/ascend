# Ascend — Agent Context

- Steven tests on Windows (Command Prompt and GitHub Desktop). Give Windows-friendly commands. `.gitattributes` forces LF so Prettier passes there.
- Cloud sessions should use the "ascend" environment, which allows `ui.shadcn.com` for `shadcn add`.
- `agentRules: false` in `next.config.ts` stops `next dev` writing into AGENTS.md.
- The root layout reads the language cookie, so it sets `export const instant = false`. With `cacheComponents`, any other request data (cookies, headers) needs `<Suspense>` or the same opt-out, or the build fails.
- Khmer message text is a draft until a native speaker checks it before the pilot.
