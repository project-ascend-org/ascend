import { ChevronRightIcon, UsersRoundIcon } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader, PageMain } from "@/components/page-layout";
import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { requireRole } from "@/lib/auth/session";
import { listTeacherClasses } from "@/lib/teacher/queries";

// Reads the session, so the page waits for the request.
export const instant = false;

// Where a teacher lands: their classes to choose from, or straight into
// their class when they teach only one.
export default async function TeacherHomePage() {
  await requireRole("teacher");
  const [t, classes] = await Promise.all([
    getTranslations("Teacher"),
    getLocale().then(listTeacherClasses),
  ]);
  if (classes.length === 1) redirect(`/teacher/${classes[0].id}`);

  return (
    <PageMain>
      <PageHeader
        title={t("classes.title")}
        description={t("classes.description")}
      />
      {classes.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <UsersRoundIcon />
            </EmptyMedia>
            <EmptyTitle>{t("classes.none")}</EmptyTitle>
            <EmptyDescription>{t("classes.noneDescription")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((choice) => (
            <li key={choice.id}>
              <Link
                href={`/teacher/${choice.id}`}
                className="bg-card hover:border-primary/50 focus-visible:ring-ring/50 flex h-full flex-col gap-4 rounded-2xl border p-5 shadow-sm transition-colors outline-none focus-visible:ring-3"
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden
                    className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl"
                  >
                    <UsersRoundIcon className="size-5" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="font-heading truncate text-lg font-semibold">
                      {choice.name}
                    </span>
                    <span className="text-muted-foreground truncate text-sm">
                      {t("grade", { grade: choice.grade })} · {choice.school}
                    </span>
                  </div>
                  <ChevronRightIcon className="text-muted-foreground mt-2 size-4" />
                </div>
                {choice.runningLesson && (
                  <Badge className="max-w-full">
                    <span className="truncate">
                      {t("classes.running", { name: choice.runningLesson })}
                    </span>
                  </Badge>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PageMain>
  );
}
