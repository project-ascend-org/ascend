"use client";

import { useTranslations } from "next-intl";
import { FieldError } from "@/components/ui/field";
import type { FormState } from "@/lib/admin/form-state";

// The message under a field, or the form's own error. Successful saves show
// a toast instead.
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

export function FormMessage({ state }: { state: FormState }) {
  const t = useTranslations("Admin");
  return state.error ? (
    <FieldError>{t(`errors.${state.error}`)}</FieldError>
  ) : null;
}
