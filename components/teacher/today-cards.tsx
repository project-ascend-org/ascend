import {
  ChevronRightIcon,
  CircleCheckIcon,
  InfoIcon,
  ListChecksIcon,
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { TeacherLesson } from "@/lib/teacher/queries";
import { cn } from "@/lib/utils";
import { LessonStatusBadge } from "./lesson-parts";

// Classes for the large buttons on the Today page.
export const largeButton = "h-11 px-6 text-base";

// The lesson the class is on, running or up next: what it covers and the
// action that matters now. More actions sit in the top corner.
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
      <div
        aria-hidden
        className={cn(
          "absolute inset-y-0 left-0 w-1.5",
          running ? "bg-success" : "bg-primary",
        )}
      />
      <div className="flex flex-col gap-8 p-6 md:p-10">
        <header className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-3">
            <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <LessonStatusBadge
                status={running ? "active" : "notStarted"}
                next
              />
              <span>{time ? `${place} · ${time}` : place}</span>
            </div>
            <h2
              id="current-lesson"
              className="font-heading text-3xl font-semibold tracking-tight md:text-4xl"
            >
              {lesson.name}
            </h2>
            {lesson.description && (
              <p className="text-muted-foreground max-w-3xl text-lg">
                {lesson.description}
              </p>
            )}
          </div>
          {menu && <div className="shrink-0">{menu}</div>}
        </header>

        {lesson.objectives.length > 0 && (
          <div className="flex flex-col gap-5 border-t pt-8">
            <h3 className="font-heading text-lg font-semibold">
              {t("lesson.objectives")}
            </h3>
            <ol className="grid gap-x-10 gap-y-6 md:grid-cols-2">
              {lesson.objectives.map((objective, index) => (
                <li key={objective.id} className="flex gap-4">
                  <span
                    aria-hidden
                    className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums"
                  >
                    {index + 1}
                  </span>
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{objective.name}</span>
                      {objective.isWrapUp && (
                        <Badge variant="secondary">{t("lesson.wrapUp")}</Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground text-sm">
                      {objective.statement}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        <footer className="flex flex-wrap items-center gap-3 border-t pt-8">
          {action}
          <Button asChild variant="outline" size="lg" className={largeButton}>
            <Link href={detailsHref}>
              <ListChecksIcon />
              {t("today.details")}
            </Link>
          </Button>
        </footer>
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
      className="bg-card flex flex-col gap-8 rounded-2xl border p-6 shadow-sm md:p-10"
    >
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="bg-primary/10 text-primary flex size-12 shrink-0 items-center justify-center rounded-full"
        >
          <CircleCheckIcon className="size-6" />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-muted-foreground text-sm">
            {t("ended")} · {time}
          </p>
          <h2
            id="ended-lesson"
            className="font-heading text-2xl font-semibold tracking-tight md:text-3xl"
          >
            {name}
          </h2>
        </div>
      </div>
      <div className="bg-muted/40 flex min-h-40 flex-col justify-center gap-1 rounded-xl border border-dashed p-6 text-center">
        <p className="font-medium">{t("summary")}</p>
        <p className="text-muted-foreground text-sm">
          {t("summaryPlaceholder")}
        </p>
      </div>
    </section>
  );
}

// The next lesson in brief, under the summary of the one that just ended.
export function UpNextCard({
  name,
  detailsHref,
}: {
  name: string;
  detailsHref: string;
}) {
  const t = useTranslations("Teacher");
  return (
    <section
      aria-labelledby="up-next"
      className="bg-card flex flex-wrap items-center justify-between gap-4 rounded-2xl border px-6 py-5"
    >
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-muted-foreground text-sm">{t("status.next")}</p>
        <h2 id="up-next" className="font-heading text-lg font-semibold">
          {name}
        </h2>
      </div>
      <Button asChild variant="outline" size="lg">
        <Link href={detailsHref}>
          {t("today.viewDetails")}
          <ChevronRightIcon />
        </Link>
      </Button>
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
