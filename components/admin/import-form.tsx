"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { maxImportRows } from "@/lib/admin/import";
import { importAccounts, type ImportState } from "@/lib/admin/import-actions";
import { useAdminForm } from "./use-admin-form";

export function ImportForm() {
  const t = useTranslations("Admin");
  const { state, pending, formProps } = useAdminForm<ImportState>(
    importAccounts,
    {},
  );

  return (
    <div className="flex flex-col gap-4">
      <form {...formProps} className="max-w-sm">
        <FieldGroup>
          <Field data-invalid={!!state.error || undefined}>
            <FieldLabel htmlFor="import-file">{t("import.file")}</FieldLabel>
            <Input
              id="import-file"
              name="file"
              type="file"
              accept=".csv,text/csv"
              required
            />
            {state.error && (
              <FieldError>
                {t(`import.errors.${state.error}`, { max: maxImportRows })}
              </FieldError>
            )}
          </Field>
          <Button type="submit" disabled={pending} className="w-fit">
            {pending ? t("import.importing") : t("import.submit")}
          </Button>
        </FieldGroup>
      </form>

      {state.created !== undefined && (
        <div role="status" className="flex flex-col gap-2">
          <p>{t("import.created", { count: state.created })}</p>
          <Button asChild variant="outline" className="w-fit">
            <Link href="/admin/accounts">{t("import.viewAccounts")}</Link>
          </Button>
        </div>
      )}

      {state.mistakes && (
        <div role="alert" className="flex flex-col gap-2">
          <p className="text-destructive font-medium">
            {t("import.mistakesTitle")}
          </p>
          <ul className="text-destructive ml-4 list-disc text-sm">
            {state.mistakes.map((mistake, index) => (
              <li key={index}>
                {t(`import.problems.${mistake.problem}`, {
                  line: mistake.line,
                  value: mistake.value ?? "",
                  max: maxImportRows,
                })}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
