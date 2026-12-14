import { CircleCheckIcon, InfoIcon, ListChecksIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { TeacherLesson } from "@/lib/teacher/queries";
import { LessonStatusBadge } from "./lesson-parts";

// The lesson the class is on, running or up next: what it covers and the
// action that matters now.
export function LessonCard({
  lesson,
  running,
  place,
  time,
  detailsHref,
  action,
  menu,
}: {
  lesson: TeacherLesson;
  running: boolean;
  place: string;
  time?: string;
  detailsHref: string;
  action: ReactNode;
  menu?: ReactNode;
}) {
  const t = useTranslations("Teacher");
  return (
    <section
      aria-labelledby="current-lesson"
      className="bg-card relative overflow-hidden rounded-2xl border shadow-sm"
    >
      <div aria-hidden className="bg-primary absolute inset-y-0 left-0 w-1.5" />
      <div className="flex flex-col gap-6 p-6 md:p-8">
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <LessonStatusBadge status={running ? "active" : "notStarted"} next />
          <span>{time ? `${place} · ${time}` : place}</span>
        </div>

        <div className="flex flex-col gap-2">
          <h2
            id="current-lesson"
            className="font-heading text-2xl font-semibold tracking-tight md:text-3xl"
          >
            {lesson.name}
          </h2>
          {lesson.description && (
            <p className="text-muted-foreground max-w-3xl text-base">
              {lesson.description}
            </p>
          )}
        </div>

        {lesson.objectives.length > 0 && (
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-medium">{t("lesson.objectives")}</h3>
            <ol className="grid gap-2 md:grid-cols-2">
              {lesson.objectives.map((objective, index) => (
                <li
                  key={objective.id}
                  className="bg-muted/50 flex items-center gap-3 rounded-lg px-3 py-2.5"
                >
                  <span
                    aria-hidden
                    className="bg-background text-primary flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums"
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0 text-sm">{objective.name}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {action}
          <Button asChild variant="outline" size="lg">
            <Link href={detailsHref}>
              <ListChecksIcon />
              {t("today.details")}
            </Link>
          </Button>
          {menu}
        </div>
      </div>
    </section>
  );
}

// Shown right after a lesson ends: which lesson, and how the class did.
export function EndedLessonCard({
  name,
  time,
}: {
  name: string;
  time: string;
}) {
  const t = useTranslations("Teacher.today");
  return (
    <section
      aria-labelledby="ended-lesson"
      className="bg-card flex flex-col gap-4 rounded-2xl border p-6"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-full"
        >
          <CircleCheckIcon className="size-5" />
        </span>
        <div className="flex min-w-0 flex-col">
          <p className="text-muted-foreground text-sm">
            {t("ended")} · {time}
          </p>
          <h2
            id="ended-lesson"
            className="font-heading truncate text-xl font-semibold"
          >
            {name}
          </h2>
        </div>
      </div>
      <div className="bg-muted/40 flex flex-col gap-1 rounded-xl border border-dashed p-4">
        <p className="font-medium">{t("summary")}</p>
        <p className="text-muted-foreground text-sm">
          {t("summaryPlaceholder")}
        </p>
      </div>
    </section>
  );
}

// A quiet note at the top of a page, such as a lesson running elsewhere.
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="bg-muted/50 flex flex-wrap items-center gap-3 rounded-xl border px-4 py-3 text-sm"
    >
      <InfoIcon className="text-primary size-4 shrink-0" />
      {children}
    </div>
  );
}
