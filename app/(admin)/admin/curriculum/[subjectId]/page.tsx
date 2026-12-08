import {
  BookOpenIcon,
  ChevronRightIcon,
  FolderInputIcon,
  LayersIcon,
  PencilIcon,
  PlusIcon,
  UploadIcon,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { MoveModuleForm } from "@/components/admin/curriculum-controls";
import { CurriculumTextForm } from "@/components/admin/curriculum-text-form";
import { CurriculumTextTabs } from "@/components/admin/curriculum-text-tabs";
import { DeleteButton } from "@/components/admin/delete-button";
import { FormDialog } from "@/components/admin/form-dialog";
import {
  PageHeader,
  PageMain,
  PageSection,
} from "@/components/admin/page-layout";
import { SortableList } from "@/components/admin/sortable-list";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { grades, sourceLanguage } from "@/lib/admin/curriculum";
import {
  createLesson,
  createModule,
  deleteModule,
  deleteSubject,
  moveModule,
} from "@/lib/admin/curriculum-actions";
import {
  getSubject,
  listLanguages,
  listSubjects,
} from "@/lib/admin/curriculum-queries";
import { requireRole } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

// Reads the session, so the page waits for the request.
export const instant = false;

export default async function SubjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ subjectId: string }>;
  searchParams: Promise<{ grade?: string }>;
}) {
  await requireRole("admin");
  const t = await getTranslations("Admin");
  const [{ subjectId }, { grade: gradeParam }] = await Promise.all([
    params,
    searchParams,
  ]);
  const [subject, languages, subjects] = await Promise.all([
    getSubject(subjectId),
    listLanguages(),
    listSubjects(),
  ]);
  if (!subject) notFound();

  const name = subject.names[sourceLanguage]?.name ?? "";
  const moduleCounts = new Map(
    grades.map((grade) => [
      grade,
      subject.modules.filter((module) => module.grade === grade).length,
    ]),
  );
  const requested = grades.find((grade) => String(grade) === gradeParam);
  const grade =
    requested ?? grades.find((value) => moduleCounts.get(value)) ?? grades[0];
  const modules = subject.modules.filter((module) => module.grade === grade);
  const subjectChoices = subjects.map((choice) => ({
    id: choice.id,
    name: choice.names[sourceLanguage]?.name ?? "",
  }));

  const iconButton = (label: string, icon: ReactNode) => (
    <Button variant="ghost" size="icon" aria-label={label} title={label}>
      {icon}
    </Button>
  );

  return (
    <PageMain>
      <PageHeader
        title={name}
        description={t("subject.description")}
        crumbs={[{ label: t("curriculum.title"), href: "/admin/curriculum" }]}
        actions={
          <>
            <FormDialog
              title={t("subject.edit")}
              wide
              trigger={
                <Button variant="outline" size="lg">
                  <PencilIcon />
                  {t("subject.edit")}
                </Button>
              }
            >
              <CurriculumTextTabs
                kind="subject"
                id={subject.id}
                languages={languages}
                text={subject.names}
              />
            </FormDialog>
            <Button asChild variant="outline" size="lg">
              <Link
                href={`/admin/curriculum/import?scope=subject:${subject.id}`}
              >
                <UploadIcon />
                {t("subject.replace")}
              </Link>
            </Button>
            <DeleteButton
              action={deleteSubject.bind(null, subject.id)}
              label={t("subject.delete")}
              title={t("deleteTitle", { name })}
              description={t("subject.deleteDescription")}
            />
          </>
        }
      />

      <nav
        aria-label={t("subject.grades")}
        className="bg-muted flex w-fit flex-wrap gap-1 rounded-xl p-1"
      >
        {grades.map((value) => (
          <Link
            key={value}
            href={`/admin/curriculum/${subject.id}?grade=${value}`}
            aria-current={value === grade ? "page" : undefined}
            className={cn(
              "text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium outline-none focus-visible:ring-3",
              value === grade && "bg-background text-foreground shadow-sm",
            )}
          >
            {t("classForm.gradeValue", { grade: value })}
            {!!moduleCounts.get(value) && (
              <span className="bg-secondary text-secondary-foreground rounded-full px-2 text-xs tabular-nums">
                {moduleCounts.get(value)}
              </span>
            )}
          </Link>
        ))}
      </nav>

      <PageSection
        title={t("subject.modulesTitle", { grade })}
        description={t("subject.modulesDescription")}
        actions={
          <FormDialog
            title={t("module.add")}
            wide
            trigger={
              <Button size="lg">
                <PlusIcon />
                {t("module.add")}
              </Button>
            }
          >
            <CurriculumTextForm
              kind="module"
              action={createModule.bind(null, subject.id, grade)}
              language={sourceLanguage}
              submitLabel={t("module.add")}
            />
          </FormDialog>
        }
      >
        {modules.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <LayersIcon />
              </EmptyMedia>
              <EmptyTitle>{t("subject.noModules", { grade })}</EmptyTitle>
              <EmptyDescription>
                {t("subject.noModulesDescription")}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <SortableList
            kind="modules"
            className="gap-4"
            items={modules.map((module) => {
              const moduleName = module.text[sourceLanguage]?.name ?? "";
              return {
                id: module.id,
                label: moduleName,
                node: (
                  <Card className="gap-4">
                    <CardHeader>
                      <CardTitle className="font-heading text-lg">
                        {moduleName}
                      </CardTitle>
                      {module.text[sourceLanguage]?.description && (
                        <CardDescription>
                          {module.text[sourceLanguage]?.description}
                        </CardDescription>
                      )}
                      <CardAction className="flex gap-0.5">
                        <FormDialog
                          title={t("module.edit")}
                          wide
                          trigger={iconButton(t("module.edit"), <PencilIcon />)}
                        >
                          <CurriculumTextTabs
                            kind="module"
                            id={module.id}
                            languages={languages}
                            text={module.text}
                          />
                        </FormDialog>
                        <FormDialog
                          title={t("module.moveTitle", { name: moduleName })}
                          trigger={iconButton(
                            t("module.move"),
                            <FolderInputIcon />,
                          )}
                        >
                          <MoveModuleForm
                            action={moveModule.bind(null, module.id)}
                            subjects={subjectChoices}
                            current={{ subjectId: subject.id, grade }}
                          />
                        </FormDialog>
                        <Button
                          asChild
                          variant="ghost"
                          size="icon"
                          aria-label={t("module.replace")}
                          title={t("module.replace")}
                        >
                          <Link
                            href={`/admin/curriculum/import?scope=module:${module.id}`}
                          >
                            <UploadIcon />
                          </Link>
                        </Button>
                        <DeleteButton
                          iconOnly
                          action={deleteModule.bind(null, module.id)}
                          label={t("module.delete")}
                          title={t("deleteTitle", { name: moduleName })}
                          description={t("module.deleteDescription")}
                        />
                      </CardAction>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-3">
                      {module.lessons.length === 0 ? (
                        <p className="text-muted-foreground text-sm">
                          {t("module.noLessons")}
                        </p>
                      ) : (
                        <SortableList
                          kind="lessons"
                          items={module.lessons.map((lesson) => {
                            const lessonName =
                              lesson.names[sourceLanguage]?.name ?? "";
                            return {
                              id: lesson.id,
                              label: lessonName,
                              node: (
                                <Link
                                  href={`/admin/curriculum/lessons/${lesson.id}`}
                                  className="hover:bg-muted/60 focus-visible:ring-ring/50 flex items-center gap-3 rounded-lg border px-3 py-2.5 outline-none focus-visible:ring-3"
                                >
                                  <BookOpenIcon className="text-primary size-4 shrink-0" />
                                  <span className="min-w-0 flex-1 truncate font-medium">
                                    {lessonName}
                                  </span>
                                  <span className="text-muted-foreground hidden text-sm sm:inline">
                                    {t("lesson.objectiveCount", {
                                      count: lesson.objectiveCount,
                                    })}
                                  </span>
                                  <ChevronRightIcon className="text-muted-foreground size-4" />
                                </Link>
                              ),
                            };
                          })}
                        />
                      )}
                      <FormDialog
                        title={t("lesson.add")}
                        wide
                        trigger={
                          <Button variant="ghost" className="w-fit">
                            <PlusIcon />
                            {t("lesson.add")}
                          </Button>
                        }
                      >
                        <CurriculumTextForm
                          kind="lesson"
                          action={createLesson.bind(null, module.id)}
                          language={sourceLanguage}
                          submitLabel={t("lesson.add")}
                        />
                      </FormDialog>
                    </CardContent>
                  </Card>
                ),
              };
            })}
          />
        )}
      </PageSection>
    </PageMain>
  );
}
