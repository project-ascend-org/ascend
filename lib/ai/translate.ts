import { generateText, Output, type LanguageModel } from "ai";
import { z } from "zod";
import template from "@/prompts/translate-curriculum.txt?raw";
import { fillPrompt } from "./prompts";

// Translating curriculum text from English. One call translates a batch of
// items, such as a lesson and its objectives, so terms stay consistent.

export type TranslatableValue = string | string[] | null;
export type TranslatableFields = Record<string, TranslatableValue>;

export type TranslationItem = {
  key: string;
  // The English text.
  source: TranslatableFields;
  // The translation already saved, or null when there is none.
  existing: TranslatableFields | null;
  // The fields whose English changed. Every field when left out. Fields not
  // listed keep their saved translation, including any hand edits.
  fields?: readonly string[];
};

function isEmpty(value: TranslatableValue | undefined) {
  return (
    value == null ||
    value === "" ||
    (Array.isArray(value) && value.length === 0)
  );
}

function emptyLike(value: TranslatableValue | undefined): TranslatableValue {
  return Array.isArray(value) ? [] : null;
}

// Translates the items and returns each one's full translation: newly
// translated fields over the saved ones. Throws, saving nothing, when the
// model's reply doesn't match what was sent, such as a list of another length.
export async function translateItems({
  model,
  language,
  context,
  items,
}: {
  model: LanguageModel;
  language: string;
  context: string;
  items: readonly TranslationItem[];
}): Promise<Record<string, TranslatableFields>> {
  const request: Record<string, Record<string, string | string[]>> = {};
  const considered = new Map<string, readonly string[]>();

  for (const item of items) {
    const fields =
      item.existing && item.fields ? item.fields : Object.keys(item.source);
    considered.set(item.key, fields);
    for (const field of fields) {
      const value = item.source[field];
      if (isEmpty(value)) continue;
      (request[item.key] ??= {})[field] = value as string | string[];
    }
  }

  let translated: Record<string, Record<string, string | string[]>> = {};
  if (Object.keys(request).length > 0) {
    const schema = z.object(
      Object.fromEntries(
        Object.entries(request).map(([key, fields]) => [
          key,
          z.object(
            Object.fromEntries(
              Object.entries(fields).map(([field, value]) => [
                field,
                Array.isArray(value)
                  ? z.array(z.string().min(1)).length(value.length)
                  : z.string().min(1),
              ]),
            ),
          ),
        ]),
      ),
    );
    const { output } = await generateText({
      model,
      output: Output.object({ schema }),
      prompt: fillPrompt(template, {
        language,
        context,
        content: JSON.stringify(request, null, 2),
      }),
    });
    translated = output as typeof translated;
  }

  const result: Record<string, TranslatableFields> = {};
  for (const item of items) {
    const merged: TranslatableFields = { ...(item.existing ?? {}) };
    for (const field of considered.get(item.key) ?? []) {
      const value = item.source[field];
      merged[field] = isEmpty(value)
        ? emptyLike(value)
        : translated[item.key][field];
    }
    result[item.key] = merged;
  }
  return result;
}
