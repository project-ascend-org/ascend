import { CheckIcon, CircleDotIcon, SkipForwardIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import type { LessonStatus } from "@/lib/teacher/lessons";
import type { TeacherLesson } from "@/lib/teacher/queries";
import { cn } from "@/lib/utils";

// A row of tabs that are links, such as a grade's subjects. Hidden when
// there's only one choice.
export function TabLinks({
  label,
  tabs,
  current,
}: {
  label: string;
  tabs: { id: string; label: ReactNode; href: string }[];
  current: string | null;
}) {
  if (tabs.length < 2) return null;
  return (
    <nav
      aria-label={label}
      className="bg-muted flex w-fit max-w-full flex-wrap gap-1 rounded-xl p-1"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          aria-current={tab.id === current ? "page" : undefined}
          className={cn(
            "text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 rounded-lg px-4 py-2 text-sm font-medium outline-none focus-visible:ring-3",
            tab.id === current && "bg-background text-foreground shadow-sm",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

// A lesson's state for the class, or that it's the class's next lesson.
export function LessonStatusBadge({
  status,
  next = false,
}: {
  status: LessonStatus;
  next?: boolean;
}) {
  const t = useTranslations("Teacher.status");
  if (status === "active") {
    return (
      <Badge variant="success">
        <CircleDotIcon />
        {t("active")}
      </Badge>
    );
  }
  if (status === "done") {
    return (
      <Badge variant="secondary">
        <CheckIcon />
        {t("done")}
      </Badge>
    );
  }
  if (status === "skipped") {
    return (
      <Badge variant="outline" className="text-muted-foreground">
        <SkipForwardIcon />
        {t("skipped")}
      </Badge>
    );
  }
  if (next) {
    return (
      <Badge variant="outline" className="border-primary/40 text-primary">
        {t("next")}
      </Badge>
    );
  }
  return null;
}

// A lesson's objectives in order, each with what students should achieve.
export function ObjectiveList({
  objectives,
}: {
  objectives: TeacherLesson["objectives"];
}) {
  const t = useTranslations("Teacher.lesson");
  return (
    <ol className="flex flex-col gap-3">
      {objectives.map((objective, index) => (
        <li
          key={objective.id}
          className="bg-card flex gap-4 rounded-xl border p-4 md:p-5"
        >
          <span
            aria-hidden
            className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums"
          >
            {index + 1}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-heading text-base font-semibold">
                {objective.name}
              </h3>
              {objective.isWrapUp && (
                <Badge variant="secondary">{t("wrapUp")}</Badge>
              )}
            </div>
            <p className="text-muted-foreground">{objective.statement}</p>
            {objective.successCriteria.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-medium">{t("successCriteria")}</p>
                <ul className="flex flex-col gap-1">
                  {objective.successCriteria.map((criterion, i) => (
                    <li key={i} className="flex gap-2 text-sm">
                      <CheckIcon className="text-primary mt-0.5 size-4 shrink-0" />
                      <span>{criterion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
