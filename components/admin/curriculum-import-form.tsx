"use client";

import {
  CircleAlertIcon,
  FileCheckIcon,
  FilePlusIcon,
  RefreshCwIcon,
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  maxCurriculumRows,
  type LessonRef,
} from "@/lib/admin/curriculum-import";
import {
  importCurriculum,
  type CurriculumImportState,
} from "@/lib/admin/curriculum-import-actions";
import { cn } from "@/lib/utils";
import { TranslationStatus } from "./translation-status";
import { useAdminForm } from "./use-admin-form";

export type ScopeOptions = {
  subjects: { id: string; name: string }[];
  modules: { id: string; subject: string; grade: number; name: string }[];
};

// Lessons shown in each list of the preview before "and more".
const shownLessons = 30;

function LessonList({
  title,
  lessons,
  tone,
}: {
  title: string;
  lessons: LessonRef[];
  tone?: "removed";
}) {
  const t = useTranslations("Admin.curriculumImport");
  if (lessons.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      <h3
        className={cn(
          "text-sm font-medium",
          tone === "removed" && "text-destructive",
        )}
      >
        {title}
      </h3>
      <ul className="text-muted-foreground flex flex-col gap-1 text-sm">
        {lessons.slice(0, shownLessons).map((lesson, index) => (
          <li key={index}>{t("lessonRef", lesson)}</li>
        ))}
        {lessons.length > shownLessons && (
          <li>{t("more", { count: lessons.length - shownLessons })}</li>
        )}
      </ul>
    </div>
  );
}

// Checks a curriculum file, shows what importing it changes, then imports it
// and translates the new text.
export function CurriculumImportForm({
  scopes,
  initialScope,
}: {
  scopes: ScopeOptions;
  initialScope?: string;
}) {
  const t = useTranslations("Admin.curriculumImport");
  const formId = useId();
  const { state, pending, formProps } = useAdminForm<CurriculumImportState>(
    importCurriculum,
    {},
    { successMessage: t("imported") },
  );
  const [mode, setMode] = useState<"add" | "replace">(
    initialScope ? "replace" : "add",
  );
  const [scope, setScope] = useState(initialScope ?? "all");

  // Imports through a hidden button in the form, so the step goes with it.
  const applyRef = useRef<HTMLButtonElement>(null);
  const apply = () => formProps.ref.current?.requestSubmit(applyRef.current);

  // A preview belongs to the form as it was checked; any change hides it.
  // Each import clears the file and starts its own translation progress.
  const [edited, setEdited] = useState(false);
  const [imports, setImports] = useState(0);
  const [shownState, setShownState] = useState(state);
  if (state !== shownState) {
    setShownState(state);
    setEdited(false);
    if (state.ok) setImports((count) => count + 1);
  }
  const preview = !edited ? state.preview : undefined;
  const changeCount = preview
    ? preview.added.length + preview.updated.length + preview.removed.length
    : 0;

  const modes = [
    { value: "add", icon: FilePlusIcon },
    { value: "replace", icon: RefreshCwIcon },
  ] as const;

  const importButton = (
    <Button
      size="lg"
      onClick={apply}
      disabled={pending || changeCount === 0}
      className="w-fit"
    >
      {pending ? t("importing") : t("import")}
    </Button>
  );

  return (
    <div className="flex flex-col gap-6">
      <form
        id={formId}
        {...formProps}
        onChange={() => setEdited(true)}
        className="flex flex-col gap-6"
      >
        <FieldGroup className="gap-6">
          <FieldSet>
            <FieldLegend variant="label">{t("mode")}</FieldLegend>
            <div className="grid gap-3 sm:grid-cols-2">
              {modes.map(({ value, icon: Icon }) => (
                <label
                  key={value}
                  className="border-border has-[:checked]:border-primary has-[:checked]:bg-secondary/60 has-[:focus-visible]:ring-ring/50 flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors has-[:focus-visible]:ring-3"
                >
                  <input
                    type="radio"
                    name="mode"
                    value={value}
                    checked={mode === value}
                    onChange={() => setMode(value)}
                    className="sr-only"
                  />
                  <span className="bg-secondary text-primary flex size-9 shrink-0 items-center justify-center rounded-full">
                    <Icon className="size-4" />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="font-medium">{t(`modes.${value}`)}</span>
                    <span className="text-muted-foreground text-sm">
                      {t(`modes.${value}Description`)}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </FieldSet>

          {mode === "replace" && (
            <Field data-invalid={state.error === "scope" || undefined}>
              <FieldLabel htmlFor={`${formId}-scope`}>{t("scope")}</FieldLabel>
              <Select
                value={scope}
                onValueChange={(value) => {
                  setScope(value);
                  setEdited(true);
                }}
              >
                <SelectTrigger id={`${formId}-scope`} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("scopeAll")}</SelectItem>
                  {scopes.subjects.length > 0 && (
                    <SelectGroup>
                      <SelectLabel>{t("scopeSubjects")}</SelectLabel>
                      {scopes.subjects.map((subject) => (
                        <SelectItem
                          key={subject.id}
                          value={`subject:${subject.id}`}
                        >
                          {subject.name}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  )}
                  {scopes.modules.length > 0 && (
                    <SelectGroup>
                      <SelectLabel>{t("scopeModules")}</SelectLabel>
                      {scopes.modules.map((module) => (
                        <SelectItem
                          key={module.id}
                          value={`module:${module.id}`}
                        >
                          {t("moduleOption", module)}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  )}
                </SelectContent>
              </Select>
              <input type="hidden" name="scope" value={scope} />
              <FieldDescription>{t("scopeHint")}</FieldDescription>
              {state.error === "scope" && (
                <FieldError>{t("errors.scope")}</FieldError>
              )}
            </Field>
          )}

          <Field
            data-invalid={
              (!!state.error && state.error !== "scope") || undefined
            }
          >
            <FieldLabel htmlFor={`${formId}-file`}>{t("file")}</FieldLabel>
            <Input
              key={imports}
              id={`${formId}-file`}
              name="file"
              type="file"
              accept=".csv,text/csv"
              required
            />
            {state.error && state.error !== "scope" && (
              <FieldError>
                {t(`errors.${state.error}`, { max: maxCurriculumRows })}
              </FieldError>
            )}
          </Field>

          {state.previewKey && (
            <input type="hidden" name="preview_key" value={state.previewKey} />
          )}

          <Button
            type="submit"
            name="intent"
            value="preview"
            size="lg"
            variant={preview ? "outline" : "default"}
            disabled={pending}
            className="w-fit"
          >
            <FileCheckIcon />
            {pending && !preview ? t("checking") : t("check")}
          </Button>
          <button
            ref={applyRef}
            type="submit"
            name="intent"
            value="apply"
            hidden
          />
        </FieldGroup>
      </form>

      {state.mistakes && (
        <Card role="alert" className="border-destructive/40">
          <CardContent className="flex flex-col gap-3">
            <p className="text-destructive flex items-center gap-2 font-medium">
              <CircleAlertIcon className="size-4" />
              {t("mistakesTitle")}
            </p>
            <ul className="text-destructive ml-6 list-disc text-sm">
              {state.mistakes.map((mistake, index) => (
                <li key={index}>
                  {t(`problems.${mistake.problem}`, {
                    line: mistake.line,
                    value: mistake.value ?? "",
                    max: maxCurriculumRows,
                  })}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {preview && (
        <Card role="status">
          <CardContent className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="font-heading text-lg font-semibold">
                {t("previewTitle")}
              </h2>
              <p className="text-muted-foreground text-sm">
                {state.changed
                  ? t("changed")
                  : changeCount === 0
                    ? t("nothingToImport")
                    : t("previewDescription")}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(
                [
                  ["added", preview.added.length],
                  ["updated", preview.updated.length],
                  ["unchanged", preview.unchanged],
                  ["removed", preview.removed.length],
                ] as const
              ).map(([key, count]) => (
                <div
                  key={key}
                  className="bg-secondary/60 flex flex-col rounded-xl p-4"
                >
                  <dt className="text-muted-foreground text-sm">
                    {t(`counts.${key}`)}
                  </dt>
                  <dd
                    className={cn(
                      "font-heading text-2xl font-semibold tabular-nums",
                      key === "removed" && count > 0 && "text-destructive",
                    )}
                  >
                    {count}
                  </dd>
                </div>
              ))}
            </dl>
            <LessonList title={t("counts.added")} lessons={preview.added} />
            <LessonList title={t("counts.updated")} lessons={preview.updated} />
            <LessonList
              title={t("counts.removed")}
              lessons={preview.removed}
              tone="removed"
            />
            {preview.removed.length > 0 ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="lg"
                    variant="destructive"
                    disabled={pending}
                    className="w-fit"
                  >
                    {pending ? t("importing") : t("import")}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t("confirmTitle")}</AlertDialogTitle>
                    <AlertDialogDescription>
                      {t("confirmDescription", {
                        count: preview.removed.length,
                      })}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                    <AlertDialogAction variant="destructive" onClick={apply}>
                      {t("confirm")}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              importButton
            )}
          </CardContent>
        </Card>
      )}

      {state.ok && state.imported && (
        <div className="flex flex-col gap-4">
          <Card role="status">
            <CardContent className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-medium">{t("summary", state.imported)}</p>
              <Button asChild variant="outline" size="lg">
                <Link href="/admin/curriculum">{t("viewCurriculum")}</Link>
              </Button>
            </CardContent>
          </Card>
          {!!state.translations && (
            <TranslationStatus
              key={imports}
              initialCount={state.translations}
              autoStart
            />
          )}
        </div>
      )}
    </div>
  );
}
