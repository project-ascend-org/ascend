import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader, PageMain, PageSection } from "@/components/page-layout";
import {
  EndLessonButton,
  LessonMenu,
  StartLessonButton,
} from "@/components/teacher/lesson-actions";
import {
  LessonStatusBadge,
  ObjectiveList,
} from "@/components/teacher/lesson-parts";
import { Badge } from "@/components/ui/badge";
import { requireRole } from "@/lib/auth/session";
import { lessonStatus } from "@/lib/teacher/lessons";
import {
  getTeacherClass,
  getTeacherLesson,
  listLessonRuns,
} from "@/lib/teacher/queries";

// Reads the session, so the page waits for the request.
export const instant = false;

// What a lesson covers, with the actions to run it for the class.
export default async function TeacherLessonPage({
  params,
}: PageProps<"/teacher/[classId]/lessons/[lessonId]">) {
  await requireRole("teacher");
  const [{ classId, lessonId }, language] = await Promise.all([
    params,
    getLocale(),
  ]);
  const [cls, lesson, t] = await Promise.all([
    getTeacherClass(classId),
    getTeacherLesson(lessonId, language),
    getTranslations("Teacher"),
  ]);
  if (!cls || !lesson) notFound();

  const runs = await listLessonRuns(cls.id);

  const status = lessonStatus(runs.find((run) => run.lessonId === lesson.id));
  const otherRun = runs.find(
    (run) => run.isActive && run.lessonId !== lesson.id,
  );
  const running = otherRun
    ? await getTeacherLesson(otherRun.lessonId, language)
    : null;
  const lessonProps = {
    classId: cls.id,
    lessonId: lesson.id,
    lessonName: lesson.name,
  };

  return (
    <PageMain>
      <PageHeader
        title={lesson.name}
        description={lesson.description ?? undefined}
        crumbs={[
          {
            label: t("lessons.title"),
            href: `/teacher/${cls.id}/lessons?grade=${lesson.grade}&subject=${lesson.subjectId}`,
          },
        ]}
        actions={
          status === "active" ? (
            <EndLessonButton {...lessonProps} />
          ) : (
            <>
              <StartLessonButton {...lessonProps} running={running?.name} />
              {status !== "done" && (
                <LessonMenu {...lessonProps} skipped={status === "skipped"} />
              )}
            </>
          )
        }
      />

      <div className="-mt-4 flex flex-wrap items-center gap-2">
        <LessonStatusBadge status={status} />
        <Badge variant="outline">{lesson.subject}</Badge>
        <Badge variant="outline">{t("grade", { grade: lesson.grade })}</Badge>
        <Badge variant="outline">{lesson.module}</Badge>
      </div>

      {lesson.objectives.length > 0 && (
        <PageSection
          title={t("lesson.objectives")}
          description={t("lesson.objectivesDescription")}
        >
          <ObjectiveList objectives={lesson.objectives} />
        </PageSection>
      )}
    </PageMain>
  );
}
