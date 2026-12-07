import "server-only";
import { translationModel } from "@/lib/ai/models";
import {
  translateItems,
  type TranslatableFields,
  type TranslationItem,
} from "@/lib/ai/translate";
import { createClient } from "@/lib/supabase/server";
import { sourceLanguage } from "./curriculum";

// Keeps curriculum translations in step with English. Saving English
// translates what changed straight away. Anything that didn't finish, such as
// a large import or a failed call, is listed by stale_curriculum_translations
// and translated in batches from the admin area.

export type TranslationKind = "subject" | "module" | "lesson" | "objective";

export const translationTables = {
  subject: { table: "subject_translations", id: "subject_id" },
  module: { table: "module_translations", id: "module_id" },
  lesson: { table: "lesson_translations", id: "lesson_id" },
  objective: { table: "objective_translations", id: "objective_id" },
} as const;

export const translatedFields = {
  subject: ["name"],
  module: ["name", "description"],
  lesson: ["name", "description"],
  objective: [
    "name",
    "statement",
    "success_criteria",
    "common_mistakes",
    "question",
    "marking_guide",
  ],
} as const satisfies Record<TranslationKind, readonly string[]>;

// One item to translate, and the fields whose English changed (every field
// when left out).
export type TranslationTarget = {
  kind: TranslationKind;
  id: string;
  fields?: readonly string[];
};

type Supabase = Awaited<ReturnType<typeof createClient>>;

// The prompt names languages in English, such as Khmer for km, which models
// follow best.
const englishNames = new Intl.DisplayNames(["en"], { type: "language" });

async function targetLanguages(supabase: Supabase) {
  const { data, error } = await supabase
    .from("languages")
    .select("language_id, name")
    .neq("language_id", sourceLanguage);
  if (error) throw new Error(`Languages query failed: ${error.code}`);
  return data;
}

// Translation rows of one kind in one language, keyed by item id.
async function readRows(
  supabase: Supabase,
  kind: TranslationKind,
  ids: readonly string[],
  language: string,
) {
  const { table, id } = translationTables[kind];
  const { data, error } = await supabase
    .from(table)
    .select(`${id}, ${translatedFields[kind].join(", ")}`)
    .in(id, ids)
    .eq("language_id", language);
  if (error) throw new Error(`Translation query failed: ${error.code}`);
  // The columns are chosen by kind, so the client can't type the rows.
  const rows = data as unknown as Record<string, unknown>[];
  return new Map(
    rows.map((row) => {
      const fields: TranslatableFields = {};
      for (const field of translatedFields[kind]) {
        fields[field] = row[field] as TranslatableFields[string];
      }
      return [row[id] as string, fields];
    }),
  );
}

async function writeRows(
  supabase: Supabase,
  kind: TranslationKind,
  language: string,
  rows: Map<string, TranslatableFields>,
) {
  if (rows.size === 0) return;
  const { table, id } = translationTables[kind];
  const { error } = await supabase.from(table).upsert(
    // Same as above: the table is chosen by kind.
    [...rows].map(([itemId, fields]) => ({
      [id]: itemId,
      language_id: language,
      ...fields,
    })) as never,
  );
  if (error) throw new Error(`Saving translation failed: ${error.code}`);
}

// Where a group of items sits, as names from subject down, so the model knows
// the grade and topic.
async function describePlace(supabase: Supabase, target: TranslationTarget) {
  const english = (rows: { language_id: string; name: string }[]) =>
    rows.find(({ language_id }) => language_id === sourceLanguage)?.name ?? "";

  if (target.kind === "subject") {
    const { data } = await supabase
      .from("subject_translations")
      .select("language_id, name")
      .eq("subject_id", target.id);
    return english(data ?? []);
  }

  let moduleId = target.id;
  let lessonName = "";
  if (target.kind !== "module") {
    const lessonId =
      target.kind === "lesson"
        ? target.id
        : (
            await supabase
              .from("objectives")
              .select("lesson_id")
              .eq("objective_id", target.id)
              .single()
          ).data?.lesson_id;
    const { data: lesson } = await supabase
      .from("lessons")
      .select("module_id, lesson_translations(language_id, name)")
      .eq("lesson_id", lessonId ?? "")
      .single();
    moduleId = lesson?.module_id ?? "";
    lessonName = english(lesson?.lesson_translations ?? []);
  }

  const { data: module } = await supabase
    .from("modules")
    .select(
      "grade, module_translations(language_id, name), subjects(subject_translations(language_id, name))",
    )
    .eq("module_id", moduleId)
    .single();
  return [
    english(module?.subjects.subject_translations ?? []),
    module ? `Grade ${module.grade}` : "",
    english(module?.module_translations ?? []),
    lessonName,
  ]
    .filter(Boolean)
    .join(" › ");
}

// Translates a group of items that sit together, such as a lesson and its
// objectives, into every other language in one call per language.
export async function translateGroup(
  targets: readonly TranslationTarget[],
  languages?: readonly string[],
) {
  if (targets.length === 0) return;
  const supabase = await createClient();
  const model = translationModel();
  const context = await describePlace(supabase, targets[0]);
  const kinds = [...new Set(targets.map(({ kind }) => kind))];

  const sources = new Map<TranslationKind, Map<string, TranslatableFields>>();
  for (const kind of kinds) {
    const ids = targets.filter((t) => t.kind === kind).map(({ id }) => id);
    sources.set(kind, await readRows(supabase, kind, ids, sourceLanguage));
  }

  for (const language of await targetLanguages(supabase)) {
    if (languages && !languages.includes(language.language_id)) continue;

    const existing = new Map<
      TranslationKind,
      Map<string, TranslatableFields>
    >();
    for (const kind of kinds) {
      const ids = targets.filter((t) => t.kind === kind).map(({ id }) => id);
      existing.set(
        kind,
        await readRows(supabase, kind, ids, language.language_id),
      );
    }

    const items: TranslationItem[] = targets.flatMap((target) => {
      const source = sources.get(target.kind)?.get(target.id);
      if (!source) return [];
      return [
        {
          key: `${target.kind}_${target.id.replaceAll("-", "")}`,
          source,
          existing: existing.get(target.kind)?.get(target.id) ?? null,
          fields: target.fields,
        },
      ];
    });
    const translated = await translateItems({
      model,
      language: englishNames.of(language.language_id) ?? language.name,
      context,
      items,
    });

    for (const kind of kinds) {
      const rows = new Map<string, TranslatableFields>();
      for (const target of targets.filter((t) => t.kind === kind)) {
        const fields =
          translated[`${target.kind}_${target.id.replaceAll("-", "")}`];
        if (fields) rows.set(target.id, fields);
      }
      await writeRows(supabase, kind, language.language_id, rows);
    }
  }
}

// Translates after a save without failing the save. Returns false when the
// translation didn't finish, so the form can say it will be retried.
export async function translateAfterSave(
  targets: readonly TranslationTarget[],
) {
  try {
    await translateGroup(targets);
    return true;
  } catch (error) {
    console.error("Translating curriculum failed", {
      kinds: targets.map(({ kind }) => kind),
      error: error instanceof Error ? error.name : "unknown",
    });
    return false;
  }
}

type PendingGroup = { language: string; targets: TranslationTarget[] };

// Items whose translation is missing or out of date, grouped so a lesson and
// its objectives are translated together.
async function pendingGroups(): Promise<PendingGroup[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("stale_curriculum_translations");
  if (error) throw new Error(`Stale translations query failed: ${error.code}`);

  const groups = new Map<string, PendingGroup>();
  for (const row of data) {
    const kind = row.kind as TranslationKind;
    const groupKey =
      kind === "lesson" || kind === "objective"
        ? `lesson:${row.lesson_id}:${row.language_id}`
        : `${kind}:${row.item_id}:${row.language_id}`;
    const group = groups.get(groupKey) ?? {
      language: row.language_id,
      targets: [],
    };
    group.targets.push({ kind, id: row.item_id });
    groups.set(groupKey, group);
  }
  // A lesson's own row goes first, so it sets the context.
  for (const group of groups.values()) {
    group.targets.sort(
      (a, b) => Number(b.kind === "lesson") - Number(a.kind === "lesson"),
    );
  }
  return [...groups.values()];
}

export async function countStaleTranslations() {
  return (await pendingGroups()).length;
}

// Translates up to `limit` waiting groups at once. Returns how many are left
// and how many failed in this batch.
export async function translatePending(limit = 4) {
  const groups = await pendingGroups();
  const batch = groups.slice(0, limit);
  const results = await Promise.allSettled(
    batch.map(({ targets, language }) => translateGroup(targets, [language])),
  );
  const failed = results.filter(({ status }) => status === "rejected").length;
  if (failed > 0) {
    console.error("Translating curriculum failed", { groups: failed });
  }
  return { remaining: groups.length - (batch.length - failed), failed };
}
