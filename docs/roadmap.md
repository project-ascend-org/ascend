# Ascend — Roadmap
 
A general guide to the order of work. GitHub issues set the actual scope and order. Only the current block is broken into slices. When a block's last slice closes, the next block's slices are planned and added here.
 
1. **Foundations:** The app deploys automatically with checks on every pull request. The admin can create accounts, and students and teachers can sign in to their own area of the app in English or Khmer.
   - [x] Project setup and CI: Next.js, TypeScript, pnpm, Tailwind and shadcn/ui, ESLint and Prettier, Vitest, codemap folders, checks on every pull request, main protected, production deploy on merge
   - [x] Interface languages: English and Khmer interface text, Khmer font, language switch
   - [x] Database setup: dev and live Supabase, schemas and grants, every table in the data model with access rules, languages filled, database tests in CI, generated types, live migrations on merge
   - [x] Sign-in and roles: username sign-in, separate areas for students, teachers and admin, saved language setting
   - [x] Account management: admin creates schools, classes and accounts, assigns classes, resets passwords
   - [x] Themes: format current app to have a user friendly default UI and added themes json to switch between.
2. **Lessons:** The admin can enter and import the curriculum. Teachers can choose which lessons their class can access, and students can reach them.
   - [x] Curriculum admin: admin adds, edits, orders and imports subjects, modules, lessons and objectives, and the existing admin area is reshaped to be cleaner and on theme
   - [x] Teacher lessons: teachers pick a subject, see their class's next lesson and what it contains, start and end it, and can browse other lessons, with simple teacher navigation that leaves room for the toolkit
   - [x] Lesson forms: a lesson holds either objectives or forms (up to one questionnaire and one research test), and forms run while their lesson runs
   - [ ] Student lessons: students navigate to and open each lesson switched on for their class
3. **Learning loop:** Students can work through a lesson with the AI tutor, one chat per objective, see each objective tick off, and finish with a wrap-up chat. Summaries of how each student did are saved.
4. **Full lesson:** Lessons run as they will in class. Teachers end each lesson by starting the end-of-lesson quiz, which locks chats and is marked by AI. Students can speak instead of type, and the tutor adapts to their preferences.
5. **Teacher dashboard:** Teachers can see their class's progress, summaries and quiz scores by objective.
6. **Pilot ready:** The platform is ready for the first day of the pilot. Teachers can run research tests and questionnaires, consent and study groups are recorded, access is limited to school networks, and live services are on paid plans. Sign-ins end automatically each day, and auth rate limits allow a whole class to sign in at once. Curriculum translation follows an agreed glossary of key terms for each language.
7. **Research analysis:** Student messages are classified each night, and research data can be exported without names. This can be built during the pilot, since messages are already stored.
8. **Teacher Toolkit:** Teachers can access the toolkit containing information on cirriculum, how to run classes, how to support students and how to use the platfom. 
9. **Home school:** Families anywhere can use Ascend through a yearly donation to the charity. One family sign-in holds a profile for each child, with easy switching between them, and parental controls behind the parent's password. Whether it shares the database is decided when the block starts.