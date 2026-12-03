"use client";

import { useTranslations } from "next-intl";
import { FieldError } from "@/components/ui/field";
import type { FormState } from "@/lib/admin/form-state";

// The message under a field, or the form's own error or success message.
export function FieldMessage({
  state,
  field,
}: {
  state: FormState;
  field: string;
}) {
  const t = useTranslations("Admin.errors");
  const error = state.fieldErrors?.[field];
  return error ? <FieldError>{t(error)}</FieldError> : null;
}

export function FormMessage({
  state,
  success,
}: {
  state: FormState;
  success?: string;
}) {
  const t = useTranslations("Admin");
  if (state.error) return <FieldError>{t(`errors.${state.error}`)}</FieldError>;
  if (state.ok) {
    return (
      <p role="status" className="text-muted-foreground text-sm">
        {success ?? t("saved")}
      </p>
    );
  }
  return null;
}
