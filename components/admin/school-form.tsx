"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { FormState } from "@/lib/admin/form-state";
import { FieldMessage, FormMessage } from "./form-message";
import { useAdminForm } from "./use-admin-form";

// Adds a school, or renames one when given its current name.
export function SchoolForm({
  action,
  name,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  name?: string;
}) {
  const t = useTranslations("Admin");
  const { state, pending, formProps } = useAdminForm(action, {});

  return (
    <form {...formProps} className="max-w-sm">
      <FieldGroup>
        <Field data-invalid={!!state.fieldErrors?.name || undefined}>
          <FieldLabel htmlFor="school-name">{t("schools.name")}</FieldLabel>
          <Input
            id="school-name"
            name="name"
            defaultValue={name}
            maxLength={100}
            required
          />
          <FieldMessage state={state} field="name" />
        </Field>
        <FormMessage state={state} />
        <Button type="submit" disabled={pending} className="w-fit">
          {name ? t("save") : t("schools.add")}
        </Button>
      </FieldGroup>
    </form>
  );
}
