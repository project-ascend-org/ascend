# Ascend — Roadmap
 
A general guide to the order of work. GitHub issues set the actual scope and order. Only the current block is broken into slices. When a block's last slice closes, the next block's slices are planned and added here.
 
1. **Foundations:** The app deploys automatically with checks on every pull request. The admin can create accounts, and students and teachers can sign in to their own area of the app in English or Khmer.
   - [ ] Project setup and CI: Next.js, TypeScript, pnpm, Tailwind and shadcn/ui, ESLint and Prettier, Vitest, checked env settings, codemap folders, checks on every pull request, main protected, production deploy on merge
   - [ ] Interface languages: English and Khmer interface text, Khmer font, language switch
   - [ ] Database setup: dev and live Supabase, schemas and grants, first tables (languages, schools, classes), database tests in CI, generated types, live migrations on merge
   - [ ] Sign-in and roles: profiles and class membership, username sign-in, separate areas for students, teachers and admin, saved language setting
   - [ ] Account management: admin creates schools, classes and accounts, assigns classes, resets passwords
2. **Lessons:** The admin can enter lessons and objectives. Teachers can choose which lessons their class can access, and students can see them.
3. **Learning loop:** Students can work through a lesson with the AI tutor, one chat per objective, see each objective tick off, and finish with a wrap-up chat. Summaries of how each student did are saved.
4. **Full lesson:** Lessons run as they will in class. Teachers can start the end-of-lesson quiz, which locks chats and is marked by AI. Students can speak instead of type, and the tutor adapts to their preferences.
5. **Teacher dashboard:** Teachers can see their class's progress, summaries and quiz scores by objective.
6. **Pilot ready:** The platform is ready for the first day of the pilot. Teachers can run research tests and questionnaires, consent and study groups are recorded, access is limited to school networks, and live services are on paid plans.
7. **Research analysis:** Student messages are classified each night, and research data can be exported without names. This can be built during the pilot, since messages are already stored.
8. **Teacher Toolkit:** Teachers can access the toolkit containing information on cirriculum, how to run classes, how to support students and how to use the platfom. 
 