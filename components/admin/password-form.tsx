"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { FormState } from "@/lib/admin/form-state";
import { FieldMessage, FormMessage } from "./form-message";
import { useAdminForm } from "./use-admin-form";

// Sets a new password for an account. It doesn't sign the user out.
export function PasswordForm({
  action,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
}) {
  const t = useTranslations("Admin");
  const { state, pending, formProps } = useAdminForm(
    action,
    {},
    { resetOnSuccess: true, successMessage: t("account.passwordSet") },
  );

  return (
    <form {...formProps} className="max-w-sm">
      <FieldGroup>
        <Field data-invalid={!!state.fieldErrors?.password || undefined}>
          <FieldLabel htmlFor="new-password">
            {t("account.newPassword")}
          </FieldLabel>
          <Input
            id="new-password"
            name="password"
            type="text"
            autoComplete="off"
            spellCheck={false}
            required
          />
          <FieldDescription>{t("accountForm.passwordHint")}</FieldDescription>
          <FieldMessage state={state} field="password" />
        </Field>
        <FormMessage state={state} />
        <Button type="submit" disabled={pending} className="w-fit">
          {t("account.setPassword")}
        </Button>
      </FieldGroup>
    </form>
  );
}
