import type { z } from "zod";

// What an admin form action sends back. Field errors and the form error are
// message keys in the form's errors namespace.
export type FormState = {
  fieldErrors?: Record<string, string>;
  error?: string;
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
