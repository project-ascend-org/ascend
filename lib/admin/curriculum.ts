import { z } from "zod";

// Curriculum rules shared by the admin forms, the CSV import and translation.

// English is the source of every curriculum text. Other languages are
// translated from it and can then be edited.
export const sourceLanguage = "en";

export const grades = [7, 8, 9, 10, 11, 12] as const;

export const curriculumKinds = [
  "subjects",
  "modules",
  "lessons",
  "objectives",
] as const;

export type CurriculumKind = (typeof curriculumKinds)[number];

export const maxNameLength = 200;
export const maxTextLength = 4000;
export const maxListItems = 20;

// Splits a list written one item per line. Leading bullets and numbers that
// people (and AI tools) add are dropped.
export function readList(text: string) {
  return text
    .split(/\r?\n/)
    .map((line) =>
      line
        .trim()
        .replace(/^([-*•]|\d+[.)])\s+/, "")
        .trim(),
    )
    .filter((line) => line !== "");
}

export function writeList(items: readonly string[] | null | undefined) {
  return (items ?? []).join("\n");
}

const name = z.string().trim().min(1).max(maxNameLength);
const text = z.string().trim().max(maxTextLength);
const optionalText = text.transform((value) => value || null);
const list = z
  .string()
  .transform(readList)
  .pipe(z.array(z.string().max(maxTextLength)).max(maxListItems));

// Form fields for each kind of item, in one language.
export const subjectFields = z.object({ name });

export const moduleFields = z.object({ name, description: optionalText });

export const lessonFields = z.object({ name, description: optionalText });

export const objectiveFields = z.object({
  name,
  statement: text.min(1),
  success_criteria: list.pipe(z.array(z.string()).min(1)),
  common_mistakes: list,
  question: optionalText,
  marking_guide: optionalText,
});

export type ObjectiveText = z.infer<typeof objectiveFields>;

// Names match without regard to case or repeated spaces.
export function sameName(a: string, b: string) {
  const normal = (value: string) =>
    value.trim().replace(/\s+/g, " ").toLowerCase();
  return normal(a) === normal(b);
}
