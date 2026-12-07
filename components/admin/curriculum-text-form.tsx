"use client";

import { useTranslations } from "next-intl";
import { useId, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  maxNameLength,
  maxTextLength,
  writeList,
} from "@/lib/admin/curriculum";
import type { FormState } from "@/lib/admin/form-state";
import { FieldMessage, FormMessage } from "./form-message";
import { useAdminForm } from "./use-admin-form";

type Kind = "subject" | "module" | "lesson" | "objective";

export type CurriculumText = Partial<
  Record<string, string | string[] | null | undefined>
>;

// Fields with rows are multiline. List fields hold one entry per line, and
// the server checks each entry's length.
const fields: Record<
  Kind,
  readonly { name: string; rows?: number; list?: boolean }[]
> = {
  subject: [{ name: "name" }],
  module: [{ name: "name" }, { name: "description", rows: 3 }],
  lesson: [{ name: "name" }, { name: "description", rows: 3 }],
  objective: [
    { name: "name" },
    { name: "statement", rows: 3 },
    { name: "success_criteria", rows: 5, list: true },
    { name: "common_mistakes", rows: 4, list: true },
    { name: "question", rows: 3 },
    { name: "marking_guide", rows: 4 },
  ],
};

const hinted = ["success_criteria", "common_mistakes", "question"];

// The text of a subject, module, lesson or objective in one language. Lists
// are written one item per line.
export function CurriculumTextForm({
  kind,
  action,
  values,
  language,
  submitLabel,
  children,
}: {
  kind: Kind;
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  values?: CurriculumText;
  language: string;
  submitLabel?: string;
  children?: ReactNode;
}) {
  const t = useTranslations("Admin");
  const id = useId();
  const { state, pending, formProps } = useAdminForm(
    action,
    {},
    { resetOnSuccess: !values },
  );

  return (
    <form {...formProps}>
      <FieldGroup className="gap-5">
        {fields[kind].map(({ name, rows, list }) => {
          const value = values?.[name];
          const fieldId = `${id}-${name}`;
          const invalid = !!state.fieldErrors?.[name] || undefined;
          return (
            <Field key={name} data-invalid={invalid}>
              <FieldLabel htmlFor={fieldId}>
                {t(`curriculum.fields.${name}`)}
              </FieldLabel>
              {rows ? (
                <Textarea
                  id={fieldId}
                  name={name}
                  lang={language}
                  rows={rows}
                  maxLength={list ? undefined : maxTextLength}
                  defaultValue={
                    Array.isArray(value) ? writeList(value) : (value ?? "")
                  }
                  aria-invalid={invalid}
                />
              ) : (
                <Input
                  id={fieldId}
                  name={name}
                  lang={language}
                  maxLength={maxNameLength}
                  defaultValue={typeof value === "string" ? value : ""}
                  aria-invalid={invalid}
                  required
                />
              )}
              {hinted.includes(name) && (
                <FieldDescription>
                  {t(`curriculum.hints.${name}`)}
                </FieldDescription>
              )}
              <FieldMessage state={state} field={name} />
            </Field>
          );
        })}
        {children}
        <FormMessage state={state} />
        <Button type="submit" size="lg" disabled={pending} className="w-fit">
          {pending ? t("saving") : (submitLabel ?? t("save"))}
        </Button>
      </FieldGroup>
    </form>
  );
}
