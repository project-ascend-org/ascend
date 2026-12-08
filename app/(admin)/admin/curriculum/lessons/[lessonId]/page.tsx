import {
  ChevronDownIcon,
  FolderInputIcon,
  ListChecksIcon,
  PlusIcon,
} from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import {
  MoveLessonForm,
  RetranslateButton,
  WrapUpSwitch,
} from "@/components/admin/curriculum-controls";
import { CurriculumTextForm } from "@/components/admin/curriculum-text-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { FormDialog } from "@/components/admin/form-dialog";
import {
  PageHeader,
  PageMain,
  PageSection,
} from "@/components/admin/page-layout";
import { SortableList } from "@/components/admin/sortable-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { sourceLanguage } from "@/lib/admin/curriculum";
import {
  createObjective,
  deleteLesson,
  deleteObjective,
  moveLesson,
  updateText,
} from "@/lib/admin/curriculum-actions";
import {
  getLesson,
  listLanguages,
  listModuleOptions,
  type LessonDetail,
} from "@/lib/admin/curriculum-queries";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

type Objective = LessonDetail["objectives"][number];

// One objective, folded to its name and statement until the admin opens it to
// edit. Structure controls only show with English, the source.
async function ObjectiveCard({
  objective,
  number,
  lessonId,
  language,
}: {
  objective: Objective;
  number: number;
  lessonId: string;
  language: string;
}) {
  const t = await getTranslations("Admin");
  const text = objective.text[language];
  const english = objective.text[sourceLanguage];
  const isSource = language === sourceLanguage;
  const name = text?.name ?? english?.name ?? "";

  return (
    <Collapsible asChild>
      <Card className="gap-0 py-0">
        <div className="flex flex-wrap items-center gap-3 p-4">
          <span className="bg-secondary text-primary flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums">
            {number}
          </span>
          <CollapsibleTrigger className="group/trigger focus-visible:ring-ring/50 flex min-w-0 flex-1 items-start gap-2 rounded-md text-left outline-none focus-visible:ring-3">
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span
                lang={text ? language : sourceLanguage}
                className="font-medium"
              >
                {name}
              </span>
              <span
                lang={text ? language : sourceLanguage}
                className="text-muted-foreground line-clamp-1 text-sm"
              >
                {text?.statement ?? english?.statement}
              </span>
            </span>
            <ChevronDownIcon className="text-muted-foreground mt-0.5 size-4 shrink-0 transition-transform group-data-[state=open]/trigger:rotate-180" />
            <span className="sr-only">{t("lesson.editObjective")}</span>
          </CollapsibleTrigger>
          {objective.isWrapUp && (
            <Badge variant="secondary">{t("lesson.wrapUp")}</Badge>
          )}
          {!isSource && !text && (
            <Badge variant="outline">
              {t("curriculum.notTranslatedShort")}
            </Badge>
          )}
          {isSource && (
            <div className="flex items-center gap-1">
              <WrapUpSwitch
                objectiveId={objective.id}
                lessonId={lessonId}
                checked={objective.isWrapUp}
              />
              <DeleteButton
                iconOnly
                action={deleteObjective.bind(null, objective.id)}
                label={t("lesson.deleteObjective")}
                title={t("deleteTitle", { name })}
                description={t("lesson.deleteObjectiveDescription")}
              />
            </div>
          )}
        </div>
        <CollapsibleContent className="border-t p-4 sm:p-6">
          <CurriculumTextForm
            kind="objective"
            action={updateText.bind(null, "objective", objective.id, language)}
            values={text ?? {}}
            language={language}
          />
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  await requireRole("admin");
  const t = await getTranslations("Admin");
  const { lessonId } = await params;
  const [lesson, languages, modules] = await Promise.all([
    getLesson(lessonId),
    listLanguages(),
    listModuleOptions(),
  ]);
  if (!lesson) notFound();

  const name = lesson.text[sourceLanguage]?.name ?? "";
  const subjectName = lesson.subject.names[sourceLanguage]?.name ?? "";
  const moduleName = lesson.module.names[sourceLanguage]?.name ?? "";

  return (
    <PageMain>
      <PageHeader
        title={name}
        description={t("lesson.place", {
          grade: lesson.module.grade,
          module: moduleName,
        })}
        crumbs={[
          { label: t("curriculum.title"), href: "/admin/curriculum" },
          {
            label: subjectName,
            href: `/admin/curriculum/${lesson.subject.id}?grade=${lesson.module.grade}`,
          },
        ]}
        actions={
          <>
            <FormDialog
              title={t("lesson.moveTitle", { name })}
              trigger={
                <Button variant="outline" size="lg">
                  <FolderInputIcon />
                  {t("lesson.move")}
                </Button>
              }
            >
              <MoveLessonForm
                action={moveLesson.bind(null, lesson.id)}
                modules={modules}
                currentModuleId={lesson.module.id}
              />
            </FormDialog>
            <DeleteButton
              action={deleteLesson.bind(
                null,
                lesson.id,
                lesson.subject.id,
                lesson.module.grade,
              )}
              label={t("lesson.delete")}
              title={t("deleteTitle", { name })}
              description={t("lesson.deleteDescription")}
            />
          </>
        }
      />

      <Tabs defaultValue={sourceLanguage} className="gap-8">
        <TabsList>
          {languages.map((language) => (
            <TabsTrigger key={language.id} value={language.id}>
              {language.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {languages.map((language) => {
          const isSource = language.id === sourceLanguage;
          return (
            <TabsContent
              key={language.id}
              value={language.id}
              className="flex flex-col gap-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-muted-foreground max-w-2xl text-sm">
                  {isSource
                    ? t("curriculum.sourceHint")
                    : lesson.text[language.id]
                      ? t("curriculum.translationHint")
                      : t("curriculum.notTranslated")}
                </p>
                {!isSource && <RetranslateButton lessonId={lesson.id} />}
              </div>

              <PageSection title={t("lesson.details")}>
                <Card>
                  <CardContent>
                    <CurriculumTextForm
                      kind="lesson"
                      action={updateText.bind(
                        null,
                        "lesson",
                        lesson.id,
                        language.id,
                      )}
                      values={lesson.text[language.id] ?? {}}
                      language={language.id}
                    />
                  </CardContent>
                </Card>
              </PageSection>

              <PageSection
                title={t("lesson.objectives")}
                description={
                  isSource ? t("lesson.objectivesDescription") : undefined
                }
                actions={
                  isSource && (
                    <FormDialog
                      title={t("lesson.addObjective")}
                      wide
                      trigger={
                        <Button size="lg">
                          <PlusIcon />
                          {t("lesson.addObjective")}
                        </Button>
                      }
                    >
                      <CurriculumTextForm
                        kind="objective"
                        action={createObjective.bind(null, lesson.id)}
                        language={sourceLanguage}
                        submitLabel={t("lesson.addObjective")}
                      >
                        <Field orientation="horizontal">
                          <Switch
                            id="new-objective-wrap-up"
                            name="is_wrap_up"
                          />
                          <FieldLabel htmlFor="new-objective-wrap-up">
                            {t("lesson.newWrapUp")}
                          </FieldLabel>
                        </Field>
                      </CurriculumTextForm>
                    </FormDialog>
                  )
                }
              >
                {lesson.objectives.length === 0 ? (
                  <Empty className="border">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <ListChecksIcon />
                      </EmptyMedia>
                      <EmptyTitle>{t("lesson.noObjectives")}</EmptyTitle>
                      <EmptyDescription>
                        {t("lesson.noObjectivesDescription")}
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : isSource ? (
                  <SortableList
                    kind="objectives"
                    items={lesson.objectives.map((objective, index) => ({
                      id: objective.id,
                      label: objective.text[sourceLanguage]?.name ?? "",
                      fixed: objective.isWrapUp,
                      node: (
                        <ObjectiveCard
                          objective={objective}
                          number={index + 1}
                          lessonId={lesson.id}
                          language={language.id}
                        />
                      ),
                    }))}
                  />
                ) : (
                  <ul className="flex flex-col gap-2">
                    {lesson.objectives.map((objective, index) => (
                      <li key={objective.id}>
                        <ObjectiveCard
                          objective={objective}
                          number={index + 1}
                          lessonId={lesson.id}
                          language={language.id}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </PageSection>
            </TabsContent>
          );
        })}
      </Tabs>
    </PageMain>
  );
}
