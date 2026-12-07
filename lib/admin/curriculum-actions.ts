"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  curriculumKinds,
  grades,
  lessonFields,
  moduleFields,
  objectiveFields,
  sourceLanguage,
  subjectFields,
} from "./curriculum";
import {
  translateAfterSave,
  translateGroup,
  translatedFields,
  translatePending,
  translationTables,
  type TranslationKind,
} from "./curriculum-translation";
import { fieldErrorsFrom, type FormState } from "./form-state";

// Curriculum changes from the admin area. They use the admin's own session,
// so access rules still apply. English is saved first and then translated;
// a translation that doesn't finish leaves the save in place with a warning.

const languageSchema = z.string().regex(/^[a-z]{2,3}$/);
const idSchema = z.uuid();

function failed(action: string, code: string): FormState {
  console.error(`${action} failed`, { code });
  return { error: "failed" };
}

function translated(ok: boolean): FormState {
  return ok ? { ok: true } : { ok: true, warning: "translationFailed" };
}

function formValues(formData: FormData, kind: TranslationKind) {
  return Object.fromEntries(
    translatedFields[kind].map((field) => [field, formData.get(field) ?? ""]),
  );
}

const fieldSchemas = {
  subject: subjectFields,
  module: moduleFields,
  lesson: lessonFields,
  objective: objectiveFields,
} as const;

// The next position after the last of the given rows.
async function nextPosition(
  query: PromiseLike<{ data: { position: number }[] | null }>,
) {
  const { data } = await query;
  return (data?.[0]?.position ?? 0) + 1;
}

// Saves an item's text in one language. Saving English translates the fields
// that changed into the other languages.
async function saveText(
  kind: TranslationKind,
  id: string,
  language: string,
  values: Record<string, unknown>,
): Promise<FormState> {
  // The table is chosen by kind, so these queries go through an untyped
  // client.
  const supabase = (await createClient()) as unknown as SupabaseClient;
  const { table, id: idColumn } = translationTables[kind];
  const fields = translatedFields[kind];

  let changed: string[] = [];
  if (language === sourceLanguage) {
    const { data, error } = await supabase
      .from(table)
      .select(fields.join(", "))
      .eq(idColumn, id)
      .eq("language_id", language)
      .maybeSingle();
    if (error) return failed("Reading curriculum text", error.code);
    const old = (data ?? {}) as Record<string, unknown>;
    changed = fields.filter(
      (field) =>
        JSON.stringify(old[field] ?? null) !==
        JSON.stringify(values[field] ?? null),
    );
  }

  const { error } = await supabase
    .from(table)
    .upsert({ [idColumn]: id, language_id: language, ...values });
  if (error) return failed("Saving curriculum text", error.code);

  const ok =
    changed.length === 0 ||
    (await translateAfterSave([{ kind, id, fields: changed }]));
  refresh();
  return translated(ok);
}

function parseText(kind: TranslationKind, formData: FormData) {
  return fieldSchemas[kind].safeParse(formValues(formData, kind));
}

export async function updateText(
  kind: TranslationKind,
  id: string,
  language: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  if (!idSchema.safeParse(id).success) return { error: "failed" };
  if (!languageSchema.safeParse(language).success) return { error: "failed" };
  const parsed = parseText(kind, formData);
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };
  return saveText(kind, id, language, parsed.data);
}

// Subjects ------------------------------------------------------------------

export async function createSubject(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const parsed = parseText("subject", formData);
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };

  const supabase = await createClient();
  const position = await nextPosition(
    supabase
      .from("subjects")
      .select("position")
      .is("deleted_at", null)
      .order("position", { ascending: false })
      .limit(1),
  );
  const { data, error } = await supabase
    .from("subjects")
    .insert({ position })
    .select("subject_id")
    .single();
  if (error) return failed("Creating subject", error.code);
  const { error: textError } = await supabase
    .from("subject_translations")
    .insert({
      subject_id: data.subject_id,
      language_id: sourceLanguage,
      ...parsed.data,
    });
  if (textError) return failed("Creating subject", textError.code);

  await translateAfterSave([{ kind: "subject", id: data.subject_id }]);
  redirect(`/admin/curriculum/${data.subject_id}`);
}

export async function deleteSubject(subjectId: string): Promise<FormState> {
  await requireRole("admin");
  const supabase = await createClient();
  const { error } = await supabase
    .from("subjects")
    .update({ deleted_at: new Date().toISOString() })
    .eq("subject_id", subjectId);
  if (error) return failed("Deleting subject", error.code);
  redirect("/admin/curriculum");
}

// Modules -------------------------------------------------------------------

const gradeSchema = z.coerce
  .number()
  .int()
  .refine((grade) => grades.includes(grade as (typeof grades)[number]));

export async function createModule(
  subjectId: string,
  grade: number,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const parsed = parseText("module", formData);
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };
  if (!gradeSchema.safeParse(grade).success) return { error: "failed" };

  const supabase = await createClient();
  const position = await nextPosition(
    supabase
      .from("modules")
      .select("position")
      .eq("subject_id", subjectId)
      .eq("grade", grade)
      .is("deleted_at", null)
      .order("position", { ascending: false })
      .limit(1),
  );
  const { data, error } = await supabase
    .from("modules")
    .insert({ subject_id: subjectId, grade, position })
    .select("module_id")
    .single();
  if (error) return failed("Creating module", error.code);
  const { error: textError } = await supabase
    .from("module_translations")
    .insert({
      module_id: data.module_id,
      language_id: sourceLanguage,
      ...parsed.data,
    });
  if (textError) return failed("Creating module", textError.code);

  const ok = await translateAfterSave([{ kind: "module", id: data.module_id }]);
  refresh();
  return translated(ok);
}

// Moves a module to the end of another subject or grade.
export async function moveModule(
  moduleId: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const subjectId = idSchema.safeParse(formData.get("subject_id"));
  const grade = gradeSchema.safeParse(formData.get("grade"));
  if (!subjectId.success) return { fieldErrors: { subject_id: "subject" } };
  if (!grade.success) return { fieldErrors: { grade: "grade" } };

  const supabase = await createClient();
  const position = await nextPosition(
    supabase
      .from("modules")
      .select("position")
      .eq("subject_id", subjectId.data)
      .eq("grade", grade.data)
      .is("deleted_at", null)
      .order("position", { ascending: false })
      .limit(1),
  );
  const { error } = await supabase
    .from("modules")
    .update({ subject_id: subjectId.data, grade: grade.data, position })
    .eq("module_id", moduleId);
  if (error) return failed("Moving module", error.code);

  redirect(`/admin/curriculum/${subjectId.data}?grade=${grade.data}`);
}

export async function deleteModule(moduleId: string): Promise<FormState> {
  await requireRole("admin");
  const supabase = await createClient();
  const { error } = await supabase
    .from("modules")
    .update({ deleted_at: new Date().toISOString() })
    .eq("module_id", moduleId);
  if (error) return failed("Deleting module", error.code);
  refresh();
  return { ok: true };
}

// Lessons -------------------------------------------------------------------

export async function createLesson(
  moduleId: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const parsed = parseText("lesson", formData);
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };

  const supabase = await createClient();
  const position = await nextPosition(
    supabase
      .from("lessons")
      .select("position")
      .eq("module_id", moduleId)
      .is("deleted_at", null)
      .order("position", { ascending: false })
      .limit(1),
  );
  const { data, error } = await supabase
    .from("lessons")
    .insert({ module_id: moduleId, position })
    .select("lesson_id")
    .single();
  if (error) return failed("Creating lesson", error.code);
  const { error: textError } = await supabase
    .from("lesson_translations")
    .insert({
      lesson_id: data.lesson_id,
      language_id: sourceLanguage,
      ...parsed.data,
    });
  if (textError) return failed("Creating lesson", textError.code);

  await translateAfterSave([{ kind: "lesson", id: data.lesson_id }]);
  redirect(`/admin/curriculum/lessons/${data.lesson_id}`);
}

// Moves a lesson to the end of another module.
export async function moveLesson(
  lessonId: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const moduleId = idSchema.safeParse(formData.get("module_id"));
  if (!moduleId.success) return { fieldErrors: { module_id: "module" } };

  const supabase = await createClient();
  const position = await nextPosition(
    supabase
      .from("lessons")
      .select("position")
      .eq("module_id", moduleId.data)
      .is("deleted_at", null)
      .order("position", { ascending: false })
      .limit(1),
  );
  const { error } = await supabase
    .from("lessons")
    .update({ module_id: moduleId.data, position })
    .eq("lesson_id", lessonId);
  if (error) return failed("Moving lesson", error.code);

  refresh();
  return { ok: true };
}

export async function deleteLesson(
  lessonId: string,
  subjectId: string,
  grade: number,
): Promise<FormState> {
  await requireRole("admin");
  const supabase = await createClient();
  const { error } = await supabase
    .from("lessons")
    .update({ deleted_at: new Date().toISOString() })
    .eq("lesson_id", lessonId);
  if (error) return failed("Deleting lesson", error.code);
  redirect(`/admin/curriculum/${subjectId}?grade=${grade}`);
}

// Objectives ----------------------------------------------------------------

// Makes one objective the lesson's wrap-up, or none, and keeps the wrap-up
// last.
async function placeWrapUp(lessonId: string, wrapUpId: string | null) {
  const supabase = await createClient();
  const { error: clearError } = await supabase
    .from("objectives")
    .update({ is_wrap_up: false })
    .eq("lesson_id", lessonId)
    .is("deleted_at", null)
    .neq("objective_id", wrapUpId ?? "00000000-0000-0000-0000-000000000000");
  if (clearError) return clearError.code;
  if (!wrapUpId) return null;

  const { error: setError } = await supabase
    .from("objectives")
    .update({ is_wrap_up: true })
    .eq("objective_id", wrapUpId);
  if (setError) return setError.code;

  const { data, error } = await supabase
    .from("objectives")
    .select("objective_id")
    .eq("lesson_id", lessonId)
    .is("deleted_at", null)
    .order("position");
  if (error) return error.code;
  const ids = data
    .map(({ objective_id }) => objective_id)
    .filter((id) => id !== wrapUpId);
  const { error: orderError } = await supabase.rpc("reorder_curriculum", {
    kind: "objectives",
    ids: [...ids, wrapUpId],
  });
  return orderError?.code ?? null;
}

export async function createObjective(
  lessonId: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const parsed = objectiveFields.safeParse(formValues(formData, "objective"));
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };
  const isWrapUp = formData.get("is_wrap_up") === "on";

  const supabase = await createClient();
  const { data: last } = await supabase
    .from("objectives")
    .select("objective_id, position, is_wrap_up")
    .eq("lesson_id", lessonId)
    .is("deleted_at", null)
    .order("position", { ascending: false })
    .limit(1);
  const { data, error } = await supabase
    .from("objectives")
    .insert({ lesson_id: lessonId, position: (last?.[0]?.position ?? 0) + 1 })
    .select("objective_id")
    .single();
  if (error) return failed("Creating objective", error.code);
  const { error: textError } = await supabase
    .from("objective_translations")
    .insert({
      objective_id: data.objective_id,
      language_id: sourceLanguage,
      ...parsed.data,
    });
  if (textError) return failed("Creating objective", textError.code);

  // A new objective goes before an existing wrap-up, unless it is the wrap-up.
  const wrapUpId = isWrapUp
    ? data.objective_id
    : last?.[0]?.is_wrap_up
      ? last[0].objective_id
      : null;
  const wrapUpError = await placeWrapUp(lessonId, wrapUpId);
  if (wrapUpError) return failed("Creating objective", wrapUpError);

  const ok = await translateAfterSave([
    { kind: "objective", id: data.objective_id },
  ]);
  refresh();
  return translated(ok);
}

export async function setWrapUp(
  objectiveId: string,
  lessonId: string,
  isWrapUp: boolean,
): Promise<FormState> {
  await requireRole("admin");
  const error = await placeWrapUp(lessonId, isWrapUp ? objectiveId : null);
  if (error) return failed("Setting wrap-up", error);
  refresh();
  return { ok: true };
}

export async function deleteObjective(objectiveId: string): Promise<FormState> {
  await requireRole("admin");
  const supabase = await createClient();
  const { error } = await supabase
    .from("objectives")
    .update({ deleted_at: new Date().toISOString(), is_wrap_up: false })
    .eq("objective_id", objectiveId);
  if (error) return failed("Deleting objective", error.code);
  refresh();
  return { ok: true };
}

// Order and translation -----------------------------------------------------

const reorderSchema = z.object({
  kind: z.enum(curriculumKinds),
  ids: z.array(idSchema).min(1).max(1000),
});

export async function reorderCurriculum(
  kind: string,
  ids: string[],
): Promise<FormState> {
  await requireRole("admin");
  const parsed = reorderSchema.safeParse({ kind, ids });
  if (!parsed.success) return { error: "failed" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("reorder_curriculum", parsed.data);
  if (error) return failed("Reordering curriculum", error.code);
  refresh();
  return { ok: true };
}

// Translates a lesson and its objectives again from English, replacing any
// edits to their translations.
export async function retranslateLesson(lessonId: string): Promise<FormState> {
  await requireRole("admin");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("objectives")
    .select("objective_id")
    .eq("lesson_id", lessonId)
    .is("deleted_at", null);
  if (error) return failed("Translating lesson", error.code);
  try {
    await translateGroup([
      { kind: "lesson", id: lessonId },
      ...data.map(({ objective_id }) => ({
        kind: "objective" as const,
        id: objective_id,
      })),
    ]);
  } catch (error) {
    console.error("Translating lesson failed", {
      error: error instanceof Error ? error.name : "unknown",
    });
    return { error: "translationFailed" };
  }
  refresh();
  return { ok: true };
}

// Translates the next batch of waiting items. The admin area calls it again
// until nothing is left.
export async function translateWaiting(): Promise<{
  remaining: number;
  failed: number;
}> {
  await requireRole("admin");
  try {
    return await translatePending();
  } catch (error) {
    console.error("Translating curriculum failed", {
      error: error instanceof Error ? error.name : "unknown",
    });
    return { remaining: -1, failed: 1 };
  }
}
