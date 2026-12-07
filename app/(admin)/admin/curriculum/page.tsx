import { LibraryIcon, PlusIcon, UploadIcon } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { CurriculumTextForm } from "@/components/admin/curriculum-text-form";
import { FormDialog } from "@/components/admin/form-dialog";
import { PageHeader, PageMain } from "@/components/admin/page-layout";
import { SortableList } from "@/components/admin/sortable-list";
import { TranslationStatus } from "@/components/admin/translation-status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { sourceLanguage } from "@/lib/admin/curriculum";
import { createSubject } from "@/lib/admin/curriculum-actions";
import { listSubjects } from "@/lib/admin/curriculum-queries";
import { countStaleTranslations } from "@/lib/admin/curriculum-translation";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

export default async function CurriculumPage() {
  await requireRole("admin");
  const t = await getTranslations("Admin.curriculum");
  const [subjects, stale] = await Promise.all([
    listSubjects(),
    countStaleTranslations(),
  ]);

  const importButton = (
    <Button asChild variant="outline" size="lg">
      <Link href="/admin/curriculum/import">
        <UploadIcon />
        {t("import")}
      </Link>
    </Button>
  );
  const addSubject = (
    <FormDialog
      title={t("addSubject")}
      description={t("addSubjectDescription")}
      trigger={
        <Button size="lg">
          <PlusIcon />
          {t("addSubject")}
        </Button>
      }
    >
      <CurriculumTextForm
        kind="subject"
        action={createSubject}
        language={sourceLanguage}
        submitLabel={t("addSubject")}
      />
    </FormDialog>
  );

  return (
    <PageMain>
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <>
            {importButton}
            {addSubject}
          </>
        }
      />

      {stale > 0 && <TranslationStatus initialCount={stale} />}

      {subjects.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <LibraryIcon />
            </EmptyMedia>
            <EmptyTitle>{t("empty")}</EmptyTitle>
            <EmptyDescription>{t("emptyDescription")}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>{importButton}</EmptyContent>
        </Empty>
      ) : (
        <SortableList
          kind="subjects"
          layout="grid"
          items={subjects.map((subject) => {
            const name = subject.names[sourceLanguage]?.name ?? "";
            const translations = Object.values(subject.names).filter(
              (row) => row && row.language_id !== sourceLanguage,
            );
            return {
              id: subject.id,
              label: name,
              node: (
                <Link
                  href={`/admin/curriculum/${subject.id}`}
                  className="group block h-full rounded-xl"
                >
                  <Card className="group-hover:ring-primary/40 h-full transition-shadow group-hover:shadow-md">
                    <CardContent className="flex h-full flex-col gap-4">
                      <div className="flex items-start gap-3">
                        <span className="bg-secondary text-primary flex size-10 shrink-0 items-center justify-center rounded-full">
                          <LibraryIcon className="size-5" />
                        </span>
                        <span className="flex min-w-0 flex-col">
                          <span className="font-heading truncate text-lg font-semibold">
                            {name}
                          </span>
                          {translations.map((row) => (
                            <span
                              key={row?.language_id}
                              lang={row?.language_id}
                              className="text-muted-foreground truncate text-sm"
                            >
                              {row?.name}
                            </span>
                          ))}
                        </span>
                      </div>
                      <div className="mt-auto flex flex-wrap items-center gap-2">
                        {subject.grades.map((grade) => (
                          <Badge key={grade} variant="secondary">
                            {t("gradeShort", { grade })}
                          </Badge>
                        ))}
                        <span className="text-muted-foreground ml-auto text-sm">
                          {t("counts", {
                            modules: subject.moduleCount,
                            lessons: subject.lessonCount,
                          })}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ),
            };
          })}
        />
      )}
    </PageMain>
  );
}
