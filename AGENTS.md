# AGENTS.md

Ascend is a learning platform for secondary schools. You build it with Steven one slice at a time. Each slice is one GitHub issue and one pull request.

## Docs

Read at the start of every slice:
- `docs/product.md`: what Ascend is and who it's for
- `docs/roadmap.md`: the plan and the current block's slices
- `docs/architecture.md`: stack, codemap, invariants, decisions
- `docs/agent_context.md`: notes carried over from past slices

Read `docs/data_model.md` before touching the database.

Next.js changes fast. Before writing Next.js code, read the guide for the installed version in `node_modules/next/dist/docs/`.

The issue sets scope, the roadmap sets order, and product.md settles direction. If a task conflicts with an invariant or decision in architecture.md, stop and flag it to Steven. Don't work around it or change it yourself.

## Slice workflow

### Prep
1. Steven confirms the slice. Read the docs and show him the slice's GitHub issue.
2. Steven adds context. Ask clarifying questions, then write a plan. The plan includes the unit or database tests that prove the feature works.
3. Wait for Steven to approve the plan, then build it.

### Work
4. Tell Steven exactly what manual steps he needs to do, such as creating accounts or keys.
5. When tests pass and the slice is complete, Steven tests it locally. Wait for his OK.

### Wrap-up
6. Review tests. Remove any test that can only fail when another one does. Keep only tests critical to the app working.
7. Give Steven the doc changes as Markdown to paste: tick the slice in roadmap.md, update the codemap in architecture.md if top-level folders changed, and data_model.md if tables changed.
8. Add to agent_context.md only notes critical to future development. Keep them short. Often there is nothing to add.
9. If the slice finishes a block, plan the next block's slices with Steven and give him the roadmap text.
10. Make sure the next slice has a GitHub issue. If not, share the roadmap item, let steven draft the issue, refine it, and once steven confirms add it to github.
11. Confirm everything is done and ask permission to open the pull request. Open it, link the issue, and say **MERGE READY**.
12. Wait for Steven to merge and confirm. Then sync main, delete the slice branch, give Steven any important notes, and finish with a clear **SLICE CLOSED** banner.

## Boundaries

- **Always:** work on a branch named `slice/<issue-number>-<short-name>`, even if the session assigned a different branch. You have permission to create and push these branches. Run all checks before asking for review. Make schema changes through migrations.
- **Ask first:** adding a dependency. Changing CI, settings or environment setup. Anything outside the issue.
- **Never:** use live credentials. Read `.env` files. Commit secrets. Merge pull requests or push to main. Remove a failing test to make the suite pass.

## Testing

- Unit tests: Vitest. Database tests: pgTAP through psql against dev.
- No end-to-end tests. Steven tests full journeys himself.
- Tests never call real AI models. Use the AI SDK's mock models.

## Environments

- Local and CI use the dev database. Production uses live.
- Settings live in `.env.local` locally, in Vercel for deploys, and in GitHub secrets for CI.

## Commands

- `pnpm dev`: run the app at http://localhost:3000
- `pnpm check`: typecheck, lint, format check and tests. Run before asking for review.
- `pnpm typecheck`, `pnpm lint`, `pnpm test`: run one check
- `pnpm format`: fix formatting
- `pnpm build`: production build (CI also runs this)
- `pnpm test:db`: database tests against dev (needs psql and `TEST_DATABASE_URL`)
- `pnpm db:types`: regenerate database types from the linked dev project

## Docs and issues

- Never edit Markdown files directly, except agent_context.md. Give Steven the exact text to change.
- Keep docs short. Use US spelling.
- GitHub issues are concise and describe functionality at a high level. No "Out of scope" section.
