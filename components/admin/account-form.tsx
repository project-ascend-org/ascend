"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Flag } from "@/components/flags";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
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
import { Textarea } from "@/components/ui/textarea";
import { accountRoles, type AccountRole } from "@/lib/admin/accounts";
import type { FormState } from "@/lib/admin/form-state";
import type { ClassOption } from "@/lib/admin/queries";
import { localeNames, locales, type Locale } from "@/lib/i18n/config";
import { defaultTheme, isThemeFor, themesFor } from "@/lib/theme/themes";
import { FieldMessage, FormMessage } from "./form-message";
import { useAdminForm } from "./use-admin-form";

export type AccountFormValues = {
  username: string;
  fullName: string;
  role: AccountRole;
  languageId: Locale;
  classIds: string[];
  examplePreferences: string;
  deliveryPreferences: string;
  theme: string;
};

function bySchool(classes: ClassOption[]) {
  const schools = new Map<string, { name: string; classes: ClassOption[] }>();
  for (const option of classes) {
    const school = schools.get(option.schoolId) ?? {
      name: option.schoolName,
      classes: [],
    };
    school.classes.push(option);
    schools.set(option.schoolId, school);
  }
  return [...schools.entries()];
}

// Creates an account, or edits one when given its current values. A student
// picks one class, a teacher any number.
export function AccountForm({
  action,
  classes,
  account,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  classes: ClassOption[];
  account?: AccountFormValues;
}) {
  const t = useTranslations("Admin");
  const tThemes = useTranslations("Themes");
  const { state, pending, formProps } = useAdminForm(action, {});
  const [role, setRole] = useState<AccountRole>(account?.role ?? "student");
  const [languageId, setLanguageId] = useState<Locale>(
    account?.languageId ?? "km",
  );
  const [classIds, setClassIds] = useState(account?.classIds ?? []);
  const [theme, setTheme] = useState(account?.theme ?? defaultTheme);
  // A theme the new role can't use falls back to the default.
  const chosenTheme = isThemeFor(theme, role) ? theme : defaultTheme;
  const chosenClassIds = role === "student" ? classIds.slice(0, 1) : classIds;
  const schools = bySchool(classes);
  const invalid = (field: string) => !!state.fieldErrors?.[field] || undefined;

  return (
    <form {...formProps} className="max-w-md">
      <FieldGroup>
        <Field data-invalid={invalid("username")}>
          <FieldLabel htmlFor="username">
            {t("accountForm.username")}
          </FieldLabel>
          <Input
            id="username"
            name="username"
            defaultValue={account?.username}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={32}
            required
          />
          <FieldDescription>{t("accountForm.usernameHint")}</FieldDescription>
          <FieldMessage state={state} field="username" />
        </Field>

        <Field data-invalid={invalid("fullName")}>
          <FieldLabel htmlFor="full-name">
            {t("accountForm.fullName")}
          </FieldLabel>
          <Input
            id="full-name"
            name="fullName"
            defaultValue={account?.fullName}
            maxLength={100}
            required
          />
          <FieldMessage state={state} field="fullName" />
        </Field>

        {!account && (
          <Field data-invalid={invalid("password")}>
            <FieldLabel htmlFor="password">
              {t("accountForm.password")}
            </FieldLabel>
            <Input
              id="password"
              name="password"
              type="text"
              autoComplete="off"
              spellCheck={false}
              required
            />
            <FieldDescription>{t("accountForm.passwordHint")}</FieldDescription>
            <FieldMessage state={state} field="password" />
          </Field>
        )}

        <Field data-invalid={invalid("role")}>
          <FieldLabel htmlFor="role">{t("accountForm.role")}</FieldLabel>
          <Select
            value={role}
            onValueChange={(value) => setRole(value as AccountRole)}
          >
            <SelectTrigger id="role" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {accountRoles.map((value) => (
                <SelectItem key={value} value={value}>
                  {t(`roles.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <input type="hidden" name="role" value={role} />
          <FieldMessage state={state} field="role" />
        </Field>

        <Field data-invalid={invalid("languageId")}>
          <FieldLabel htmlFor="language">
            {t("accountForm.language")}
          </FieldLabel>
          <Select
            value={languageId}
            onValueChange={(value) => setLanguageId(value as Locale)}
          >
            <SelectTrigger id="language" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {locales.map((value) => (
                <SelectItem key={value} value={value} lang={value}>
                  <Flag locale={value} />
                  {localeNames[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <input type="hidden" name="languageId" value={languageId} />
          <FieldMessage state={state} field="languageId" />
        </Field>

        {account && (
          <Field data-invalid={invalid("theme")}>
            <FieldLabel htmlFor="theme">{t("accountForm.theme")}</FieldLabel>
            <Select value={chosenTheme} onValueChange={setTheme}>
              <SelectTrigger id="theme" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {themesFor(role).map((value) => (
                  <SelectItem key={value} value={value}>
                    {tThemes(value)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <input type="hidden" name="theme" value={chosenTheme} />
            <FieldMessage state={state} field="theme" />
          </Field>
        )}

        {chosenClassIds.map((classId) => (
          <input key={classId} type="hidden" name="classIds" value={classId} />
        ))}
        {classes.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            {t("accountForm.noClasses")}
          </p>
        ) : role === "student" ? (
          <Field data-invalid={invalid("classIds")}>
            <FieldLabel htmlFor="class">{t("accountForm.class")}</FieldLabel>
            <Select
              value={classIds[0] ?? ""}
              onValueChange={(value) => setClassIds([value])}
            >
              <SelectTrigger id="class" className="w-full">
                <SelectValue placeholder={t("accountForm.chooseClass")} />
              </SelectTrigger>
              <SelectContent>
                {schools.map(([schoolId, school]) => (
                  <SelectGroup key={schoolId}>
                    <SelectLabel>{school.name}</SelectLabel>
                    {school.classes.map((option) => (
                      <SelectItem key={option.classId} value={option.classId}>
                        {option.className}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
            <FieldMessage state={state} field="classIds" />
          </Field>
        ) : (
          <FieldSet data-invalid={invalid("classIds")}>
            <FieldLegend variant="label">
              {t("accountForm.classes")}
            </FieldLegend>
            {schools.map(([schoolId, school]) => (
              <FieldGroup key={schoolId} className="gap-2">
                <p className="text-muted-foreground text-sm">{school.name}</p>
                {school.classes.map((option) => (
                  <Field key={option.classId} orientation="horizontal">
                    <Checkbox
                      id={`class-${option.classId}`}
                      checked={classIds.includes(option.classId)}
                      onCheckedChange={(checked) =>
                        setClassIds((current) =>
                          checked
                            ? [...current, option.classId]
                            : current.filter((id) => id !== option.classId),
                        )
                      }
                    />
                    <FieldLabel
                      htmlFor={`class-${option.classId}`}
                      className="font-normal"
                    >
                      {option.className}
                    </FieldLabel>
                  </Field>
                ))}
              </FieldGroup>
            ))}
            <FieldMessage state={state} field="classIds" />
          </FieldSet>
        )}

        {account && role === "student" && (
          <>
            <Field data-invalid={invalid("examplePreferences")}>
              <FieldLabel htmlFor="example-preferences">
                {t("accountForm.examplePreferences")}
              </FieldLabel>
              <Textarea
                id="example-preferences"
                name="examplePreferences"
                defaultValue={account.examplePreferences}
                maxLength={1000}
              />
              <FieldMessage state={state} field="examplePreferences" />
            </Field>
            <Field data-invalid={invalid("deliveryPreferences")}>
              <FieldLabel htmlFor="delivery-preferences">
                {t("accountForm.deliveryPreferences")}
              </FieldLabel>
              <Textarea
                id="delivery-preferences"
                name="deliveryPreferences"
                defaultValue={account.deliveryPreferences}
                maxLength={1000}
              />
              <FieldMessage state={state} field="deliveryPreferences" />
            </Field>
          </>
        )}

        <FormMessage state={state} />
        <Button type="submit" disabled={pending} className="w-fit">
          {account ? t("save") : t("accountForm.create")}
        </Button>
      </FieldGroup>
    </form>
  );
}
