import { z } from "zod";
import { newPasswordSchema, usernameSchema } from "@/lib/auth/credentials";
import { locales } from "@/lib/i18n/config";
import { isThemeFor } from "@/lib/theme/themes";

// The admin manages students and teachers. Admin accounts are set up by hand
// in Supabase.
export const accountRoles = ["student", "teacher"] as const;

export type AccountRole = (typeof accountRoles)[number];

export const fullNameSchema = z.string().trim().min(1).max(100);

// A student belongs to exactly one class. A teacher can teach any number.
export function classesFitRole(role: AccountRole, classIds: readonly string[]) {
  return role === "teacher" || classIds.length === 1;
}

// Empty text is saved as null.
const preferencesSchema = z
  .string()
  .trim()
  .max(1000)
  .transform((value) => value || null);

const accountFields = {
  username: usernameSchema,
  fullName: fullNameSchema,
  role: z.enum(accountRoles),
  languageId: z.enum(locales),
  classIds: z.array(z.uuid()),
};

function fitsClassRule(account: { role: AccountRole; classIds: string[] }) {
  return classesFitRole(account.role, account.classIds);
}

export const newAccountSchema = z
  .object({ ...accountFields, password: newPasswordSchema })
  .refine(fitsClassRule, { path: ["classIds"] });

export const accountSchema = z
  .object({
    ...accountFields,
    examplePreferences: preferencesSchema,
    deliveryPreferences: preferencesSchema,
    theme: z.string(),
  })
  .refine(fitsClassRule, { path: ["classIds"] })
  .refine(({ theme, role }) => isThemeFor(theme, role), { path: ["theme"] });

// Reads the account form. Fields a form leaves out are ignored by the schema.
export function readAccountForm(formData: FormData) {
  return {
    username: formData.get("username"),
    fullName: formData.get("fullName"),
    password: formData.get("password"),
    role: formData.get("role"),
    languageId: formData.get("languageId"),
    classIds: formData.getAll("classIds"),
    examplePreferences: formData.get("examplePreferences") ?? "",
    deliveryPreferences: formData.get("deliveryPreferences") ?? "",
    theme: formData.get("theme"),
  };
}
