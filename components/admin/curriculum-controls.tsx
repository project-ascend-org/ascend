"use client";

import { LanguagesIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { grades } from "@/lib/admin/curriculum";
import { retranslateLesson, setWrapUp } from "@/lib/admin/curriculum-actions";
import type { FormState } from "@/lib/admin/form-state";
import { FieldMessage, FormMessage } from "./form-message";
import { useAdminForm } from "./use-admin-form";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

// Makes an objective the lesson's wrap-up, which always comes last.
export function WrapUpSwitch({
  objectiveId,
  lessonId,
  checked,
}: {
  objectiveId: string;
  lessonId: string;
  checked: boolean;
}) {
  const t = useTranslations("Admin.lesson");
  const tAdmin = useTranslations("Admin");
  const id = useId();
  const [pending, startTransition] = useTransition();

  function change(isWrapUp: boolean) {
    startTransition(async () => {
      const result = await setWrapUp(objectiveId, lessonId, isWrapUp);
      if (result.error) toast.error(tAdmin(`errors.${result.error}`));
    });
  }

  return (
    <div className="flex items-center gap-2">
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={change}
        disabled={pending}
      />
      <label htmlFor={id} className="text-sm">
        {t("wrapUp")}
      </label>
    </div>
  );
}

// Translates a lesson and its objectives again from English. Edits to their
// translations are replaced, so it asks first.
export function RetranslateButton({ lessonId }: { lessonId: string }) {
  const t = useTranslations("Admin.lesson");
  const tAdmin = useTranslations("Admin");
  const [pending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const result = await retranslateLesson(lessonId);
      if (result.ok) toast.success(t("retranslated"));
      else toast.error(tAdmin(`errors.${result.error ?? "failed"}`));
    });
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="lg" disabled={pending}>
          <LanguagesIcon />
          {pending ? t("retranslating") : t("retranslate")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("retranslateTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("retranslateDescription")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{tAdmin("cancel")}</AlertDialogCancel>
          <AlertDialogAction onClick={confirm}>
            {t("retranslate")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export type ModuleChoice = {
  id: string;
  subject: string;
  grade: number;
  name: string;
};

// Moves a lesson to the end of another module.
export function MoveLessonForm({
  action,
  modules,
  currentModuleId,
}: {
  action: Action;
  modules: ModuleChoice[];
  currentModuleId: string;
}) {
  const t = useTranslations("Admin");
  const id = useId();
  const { state, pending, formProps } = useAdminForm(
    action,
    {},
    { successMessage: t("lesson.moved") },
  );
  const [moduleId, setModuleId] = useState(currentModuleId);

  // Modules grouped by subject and grade, in curriculum order.
  const groups = new Map<string, ModuleChoice[]>();
  for (const choice of modules) {
    const key = t("curriculum.subjectGrade", choice);
    groups.set(key, [...(groups.get(key) ?? []), choice]);
  }

  return (
    <form {...formProps}>
      <FieldGroup>
        <Field data-invalid={!!state.fieldErrors?.module_id || undefined}>
          <FieldLabel htmlFor={id}>{t("lesson.moveTo")}</FieldLabel>
          <Select value={moduleId} onValueChange={setModuleId}>
            <SelectTrigger id={id} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[...groups].map(([label, choices]) => (
                <SelectGroup key={label}>
                  <SelectLabel>{label}</SelectLabel>
                  {choices.map((choice) => (
                    <SelectItem key={choice.id} value={choice.id}>
                      {choice.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
          <input type="hidden" name="module_id" value={moduleId} />
          <FieldMessage state={state} field="module_id" />
        </Field>
        <FormMessage state={state} />
        <Button
          type="submit"
          size="lg"
          disabled={pending || moduleId === currentModuleId}
          className="w-fit"
        >
          {pending ? t("saving") : t("lesson.move")}
        </Button>
      </FieldGroup>
    </form>
  );
}

// Moves a module to the end of another subject or grade.
export function MoveModuleForm({
  action,
  subjects,
  current,
}: {
  action: Action;
  subjects: { id: string; name: string }[];
  current: { subjectId: string; grade: number };
}) {
  const t = useTranslations("Admin");
  const id = useId();
  const { state, pending, formProps } = useAdminForm(action, {});
  const [subjectId, setSubjectId] = useState(current.subjectId);
  const [grade, setGrade] = useState(String(current.grade));
  const unchanged =
    subjectId === current.subjectId && grade === String(current.grade);

  return (
    <form {...formProps}>
      <FieldGroup>
        <Field data-invalid={!!state.fieldErrors?.subject_id || undefined}>
          <FieldLabel htmlFor={`${id}-subject`}>
            {t("module.subject")}
          </FieldLabel>
          <Select value={subjectId} onValueChange={setSubjectId}>
            <SelectTrigger id={`${id}-subject`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {subjects.map((subject) => (
                <SelectItem key={subject.id} value={subject.id}>
                  {subject.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <input type="hidden" name="subject_id" value={subjectId} />
          <FieldMessage state={state} field="subject_id" />
        </Field>
        <Field data-invalid={!!state.fieldErrors?.grade || undefined}>
          <FieldLabel htmlFor={`${id}-grade`}>
            {t("classForm.grade")}
          </FieldLabel>
          <Select value={grade} onValueChange={setGrade}>
            <SelectTrigger id={`${id}-grade`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {grades.map((value) => (
                <SelectItem key={value} value={String(value)}>
                  {t("classForm.gradeValue", { grade: value })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <input type="hidden" name="grade" value={grade} />
          <FieldMessage state={state} field="grade" />
        </Field>
        <FormMessage state={state} />
        <Button
          type="submit"
          size="lg"
          disabled={pending || unchanged}
          className="w-fit"
        >
          {pending ? t("saving") : t("module.move")}
        </Button>
      </FieldGroup>
    </form>
  );
}
