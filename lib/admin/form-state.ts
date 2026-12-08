import type { z } from "zod";

// What an admin form action sends back. Field errors and the form error are
// message keys in the form's errors namespace. A warning is a message key in
// the warnings namespace, shown after a save that mostly worked.
export type FormState = {
  fieldErrors?: Record<string, string>;
  error?: string;
  warning?: string;
  ok?: boolean;
};

// One error per field, keyed by the field's name.
export function fieldErrorsFrom(error: z.ZodError) {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    fieldErrors[field] ??= field;
  }
  return fieldErrors;
}
