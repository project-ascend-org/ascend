import { CalendarCheckIcon, LibraryBigIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { PageHeader, PageMain } from "@/components/page-layout";
import {
  EndLessonButton,
  LessonMenu,
  StartLessonButton,
} from "@/components/teacher/lesson-actions";
import { TabLinks } from "@/components/teacher/lesson-parts";
import {
  EndedLessonCard,
  largeButton,
  LessonCard,
  Notice,
  UpNextCard,
} from "@/components/teacher/today-cards";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { requireRole } from "@/lib/auth/session";
import { defaultSubjectId, nextLessonId } from "@/lib/teacher/lessons";
import {
  getGradeCurriculum,
  getTeacherClass,
  getTeacherLesson,
  listLessonRuns,
  type GradeSubject,
  type TeacherLesson,
} from "@/lib/teacher/queries";

// Reads the session, so the page waits for the request.
export const instant = false;

// Where a lesson sits in its subject, by module and number.
function findPlace(subject: GradeSubject | undefined, lessonId: string) {
  for (const group of subject?.modules ?? []) {
    const lesson = group.lessons.find(({ id }) => id === lessonId);
    if (lesson) return { module: group.name, number: lesson.number };
  }
  return null;
}

// A class's lesson for today: the one running, or the next one to start.
export default async function TodayPage({
  params,
  searchParams,
}: PageProps<"/teacher/[classId]">) {
  await requireRole("teacher");
  const [{ classId }, query, language] = await Promise.all([
    params,
    searchParams,
    getLocale(),
  ]);
  const cls = await getTeacherClass(classId);
  if (!cls) notFound();

  const [t, format, subjects, runs] = await Promise.all([
    getTranslations("Teacher"),
    getFormatter(),
    getGradeCurriculum(cls.grade, language),
    listLessonRuns(cls.id),
  ]);

  const subjectId =
    subjects.find(({ id }) => id === query.subject)?.id ??
    defaultSubjectId(subjects, runs);
  const subject = subjects.find(({ id }) => id === subjectId);
  const runningRun = runs.find(({ isActive }) => isActive);
  const endedRun = runs.find(
    (run) => run.lessonId === query.ended && !run.isActive && run.endedAt,
  );
  const nextId = subject ? nextLessonId(subject.lessonIds, runs) : null;

  const [running, next, ended] = await Promise.all([
    runningRun ? getTeacherLesson(runningRun.lessonId, language) : null,
    nextId ? getTeacherLesson(nextId, language) : null,
    endedRun ? getTeacherLesson(endedRun.lessonId, language) : null,
  ]);
  const runningHere = running?.subjectId === subjectId ? running : null;

  const time = (iso: string | null | undefined) =>
    iso
      ? format.dateTime(new Date(iso), {
          weekday: "short",
          hour: "numeric",
          minute: "2-digit",
          timeZone: cls.timeZone,
        })
      : "";
  const placeOf = (lesson: TeacherLesson) => {
    const place = findPlace(subject, lesson.id);
    return place ? t("today.place", place) : lesson.module;
  };
  const lessonHref = (id: string) => `/teacher/${cls.id}/lessons/${id}`;
  const lessonProps = (lesson: TeacherLesson) => ({
    classId: cls.id,
    lessonId: lesson.id,
    lessonName: lesson.name,
  });

  return (
    <PageMain>
      <PageHeader
        title={t("today.title")}
        description={`${cls.name} · ${t("grade", { grade: cls.grade })} · ${cls.school}`}
      />

      <TabLinks
        label={t("subjects")}
        current={subjectId}
        tabs={subjects.map(({ id, name }) => ({
          id,
          label: name,
          href: `/teacher/${cls.id}?subject=${id}`,
        }))}
      />

      {ended && (
        <EndedLessonCard name={ended.name} time={time(endedRun?.endedAt)} />
      )}

      {running && !runningHere && (
        <Notice>
          <span className="flex-1">
            {t("today.runningElsewhere", {
              name: running.name,
              subject: running.subject,
            })}
          </span>
          <Button asChild variant="outline">
            <Link href={lessonHref(running.id)}>{t("today.goToRunning")}</Link>
          </Button>
        </Notice>
      )}

      {runningHere ? (
        <LessonCard
          lesson={runningHere}
          running
          place={placeOf(runningHere)}
          time={t("today.startedAt", { time: time(runningRun?.startedAt) })}
          detailsHref={lessonHref(runningHere.id)}
          action={
            <EndLessonButton
              {...lessonProps(runningHere)}
              className={largeButton}
            />
          }
        />
      ) : next && ended ? (
        <UpNextCard name={next.name} detailsHref={lessonHref(next.id)} />
      ) : next ? (
        <LessonCard
          lesson={next}
          running={false}
          place={placeOf(next)}
          detailsHref={lessonHref(next.id)}
          action={
            <StartLessonButton
              {...lessonProps(next)}
              running={running?.name}
              className={largeButton}
            />
          }
          menu={<LessonMenu {...lessonProps(next)} skipped={false} />}
        />
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {subject ? <CalendarCheckIcon /> : <LibraryBigIcon />}
            </EmptyMedia>
            <EmptyTitle>
              {subject ? t("today.allDone") : t("today.noLessons")}
            </EmptyTitle>
            <EmptyDescription>
              {subject
                ? t("today.allDoneDescription", { subject: subject.name })
                : t("today.noLessonsDescription", { grade: cls.grade })}
            </EmptyDescription>
          </EmptyHeader>
          {subject && (
            <EmptyContent>
              <Button asChild variant="outline">
                <Link href={`/teacher/${cls.id}/lessons?subject=${subject.id}`}>
                  {t("today.browse")}
                </Link>
              </Button>
            </EmptyContent>
          )}
        </Empty>
      )}
    </PageMain>
  );
}
