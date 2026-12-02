"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FormState } from "@/lib/admin/form-state";
import { FieldMessage, FormMessage } from "./form-message";
import { useAdminForm } from "./use-admin-form";

const grades = [7, 8, 9, 10, 11, 12];

// Adds a class to a school, or edits one when given its current details.
export function ClassForm({
  action,
  current,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  current?: { name: string; grade: number };
}) {
  const t = useTranslations("Admin");
  const { state, pending, formProps } = useAdminForm(
    action,
    {},
    { resetOnSuccess: !current },
  );
  const [grade, setGrade] = useState(current ? String(current.grade) : "");

  return (
    <form {...formProps} className="max-w-sm">
      <FieldGroup>
        <Field data-invalid={!!state.fieldErrors?.name || undefined}>
          <FieldLabel htmlFor="class-name">{t("classForm.name")}</FieldLabel>
          <Input
            id="class-name"
            name="name"
            defaultValue={current?.name}
            maxLength={100}
            required
          />
          <FieldMessage state={state} field="name" />
        </Field>
        <Field data-invalid={!!state.fieldErrors?.grade || undefined}>
          <FieldLabel htmlFor="class-grade">{t("classForm.grade")}</FieldLabel>
          <Select value={grade} onValueChange={setGrade}>
            <SelectTrigger id="class-grade" className="w-full">
              <SelectValue placeholder={t("classForm.chooseGrade")} />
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
        <Button type="submit" disabled={pending} className="w-fit">
          {current ? t("save") : t("school.addClass")}
        </Button>
      </FieldGroup>
    </form>
  );
}
