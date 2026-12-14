import { ChevronRightIcon, LibraryBigIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader, PageMain } from "@/components/page-layout";
import { LessonStatusBadge, TabLinks } from "@/components/teacher/lesson-parts";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { grades } from "@/lib/admin/curriculum";
import { requireRole } from "@/lib/auth/session";
import {
  defaultSubjectId,
  lessonStatus,
  nextLessonId,
} from "@/lib/teacher/lessons";
import {
  getGradeCurriculum,
  getTeacherClass,
  listLessonRuns,
} from "@/lib/teacher/queries";

// Reads the session, so the page waits for the request.
export const instant = false;

// Every lesson in teaching order, for one grade and subject. It opens on the
// class's own grade.
export default async function LessonsPage({
  params,
  searchParams,
}: PageProps<"/teacher/[classId]/lessons">) {
  await requireRole("teacher");
  const [{ classId }, query, language] = await Promise.all([
    params,
    searchParams,
    getLocale(),
  ]);
  const cls = await getTeacherClass(classId);
  if (!cls) notFound();

  const grade =
    grades.find((value) => String(value) === query.grade) ?? cls.grade;
  const ownGrade = grade === cls.grade;
  const [t, subjects, runs] = await Promise.all([
    getTranslations("Teacher"),
    getGradeCurriculum(grade, language),
    listLessonRuns(cls.id),
  ]);

  const subjectId =
    subjects.find(({ id }) => id === query.subject)?.id ??
    (ownGrade ? defaultSubjectId(subjects, runs) : (subjects[0]?.id ?? null));
  const subject = subjects.find(({ id }) => id === subjectId);
  const nextId =
    ownGrade && subject ? nextLessonId(subject.lessonIds, runs) : null;
  const runOf = new Map(runs.map((run) => [run.lessonId, run]));
  const href = (gradeValue: number, subject?: string | null) =>
    `/teacher/${cls.id}/lessons?grade=${gradeValue}${subject ? `&subject=${subject}` : ""}`;

  return (
    <PageMain>
      <PageHeader
        title={t("lessons.title")}
        description={t("lessons.description")}
      />

      <div className="flex flex-col gap-3">
        <TabLinks
          label={t("lessons.grades")}
          current={String(grade)}
          tabs={grades.map((value) => ({
            id: String(value),
            label: t("grade", { grade: value }),
            href: href(value, subjectId),
          }))}
        />
        <TabLinks
          label={t("subjects")}
          current={subjectId}
          tabs={subjects.map(({ id, name }) => ({
            id,
            label: name,
            href: href(grade, id),
          }))}
        />
      </div>

      {!subject ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <LibraryBigIcon />
            </EmptyMedia>
            <EmptyTitle>{t("lessons.none", { grade })}</EmptyTitle>
            <EmptyDescription>{t("lessons.noneDescription")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-6">
          {subject.modules
            .filter(({ lessons }) => lessons.length > 0)
            .map((module) => (
              <section key={module.id} className="flex flex-col gap-3">
                <h2 className="font-heading text-lg font-semibold">
                  {t("lessons.module", {
                    number: module.number,
                    name: module.name,
                  })}
                </h2>
                <ul className="bg-card divide-y overflow-hidden rounded-xl border">
                  {module.lessons.map((lesson) => (
                    <li key={lesson.id}>
                      <Link
                        href={`/teacher/${cls.id}/lessons/${lesson.id}`}
                        className="hover:bg-muted/60 focus-visible:bg-muted/60 flex items-center gap-4 px-4 py-3 outline-none"
                      >
                        <span className="text-muted-foreground w-6 shrink-0 text-right text-sm tabular-nums">
                          {lesson.number}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate font-medium">
                            {lesson.name}
                          </span>
                          <span className="text-muted-foreground text-sm">
                            {t("lessons.objectiveCount", {
                              count: lesson.objectiveCount,
                            })}
                          </span>
                        </span>
                        <LessonStatusBadge
                          status={lessonStatus(runOf.get(lesson.id))}
                          next={lesson.id === nextId}
                        />
                        <ChevronRightIcon className="text-muted-foreground size-4 shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>
      )}
    </PageMain>
  );
}
