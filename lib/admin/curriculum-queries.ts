import "server-only";
import type { PostgrestError } from "@supabase/supabase-js";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { sourceLanguage } from "./curriculum";
import type { ExistingSubject } from "./curriculum-import";

// Curriculum reads for the admin area. The admin also sees soft-deleted rows,
// so every read leaves them out itself. Pages call requireRole("admin") first.

function isId(id: string) {
  return z.uuid().safeParse(id).success;
}

function must<Result extends { data: unknown; error: PostgrestError | null }>(
  result: Result,
): Extract<Result, { error: null }>["data"] {
  if (result.error) {
    throw new Error(`Curriculum query failed: ${result.error.code}`);
  }
  return result.data;
}

function byPosition<Item extends { position: number }>(items: Item[]) {
  return [...items].sort((a, b) => a.position - b.position);
}

// Translation rows keyed by language.
function byLanguage<Row extends { language_id: string }>(rows: Row[]) {
  return Object.fromEntries(rows.map((row) => [row.language_id, row])) as {
    [language: string]: Row | undefined;
  };
}

function asList(value: unknown) {
  return Array.isArray(value) ? value.map(String) : [];
}

export type Language = { id: string; name: string };

// Every language, English first.
export async function listLanguages(): Promise<Language[]> {
  const supabase = await createClient();
  const languages = must(
    await supabase.from("languages").select("language_id, name"),
  );
  return languages
    .map(({ language_id, name }) => ({ id: language_id, name }))
    .sort(
      (a, b) =>
        Number(b.id === sourceLanguage) - Number(a.id === sourceLanguage) ||
        a.id.localeCompare(b.id),
    );
}

export async function listSubjects() {
  const supabase = await createClient();
  const subjects = must(
    await supabase
      .from("subjects")
      .select(
        "subject_id, position, created_at, subject_translations(language_id, name), modules(module_id, grade, lessons(lesson_id))",
      )
      .is("deleted_at", null)
      .is("modules.deleted_at", null)
      .is("modules.lessons.deleted_at", null)
      .order("position")
      .order("created_at"),
  );
  return subjects.map((subject) => ({
    id: subject.subject_id,
    names: byLanguage(subject.subject_translations),
    grades: [...new Set(subject.modules.map(({ grade }) => grade))].sort(
      (a, b) => a - b,
    ),
    moduleCount: subject.modules.length,
    lessonCount: subject.modules.reduce(
      (count, { lessons }) => count + lessons.length,
      0,
    ),
  }));
}

export type SubjectSummary = Awaited<ReturnType<typeof listSubjects>>[number];

export async function getSubject(subjectId: string) {
  if (!isId(subjectId)) return null;
  const supabase = await createClient();
  const subject = must(
    await supabase
      .from("subjects")
      .select(
        `subject_id, subject_translations(language_id, name),
         modules(module_id, grade, position, module_translations(language_id, name, description),
           lessons(lesson_id, position, lesson_translations(language_id, name),
             objectives(objective_id)))`,
      )
      .eq("subject_id", subjectId)
      .is("deleted_at", null)
      .is("modules.deleted_at", null)
      .is("modules.lessons.deleted_at", null)
      .is("modules.lessons.objectives.deleted_at", null)
      .maybeSingle(),
  );
  if (!subject) return null;
  return {
    id: subject.subject_id,
    names: byLanguage(subject.subject_translations),
    modules: byPosition(subject.modules).map((module) => ({
      id: module.module_id,
      grade: module.grade,
      text: byLanguage(module.module_translations),
      lessons: byPosition(module.lessons).map((lesson) => ({
        id: lesson.lesson_id,
        names: byLanguage(lesson.lesson_translations),
        objectiveCount: lesson.objectives.length,
      })),
    })),
  };
}

export async function getLesson(lessonId: string) {
  if (!isId(lessonId)) return null;
  const supabase = await createClient();
  const lesson = must(
    await supabase
      .from("lessons")
      .select(
        `lesson_id, module_id, lesson_translations(language_id, name, description),
         modules(module_id, grade, module_translations(language_id, name),
           subjects(subject_id, subject_translations(language_id, name))),
         objectives(objective_id, position, is_wrap_up,
           objective_translations(language_id, name, statement, success_criteria,
             common_mistakes, question, marking_guide))`,
      )
      .eq("lesson_id", lessonId)
      .is("deleted_at", null)
      .is("objectives.deleted_at", null)
      .maybeSingle(),
  );
  if (!lesson) return null;
  return {
    id: lesson.lesson_id,
    text: byLanguage(lesson.lesson_translations),
    module: {
      id: lesson.modules.module_id,
      grade: lesson.modules.grade,
      names: byLanguage(lesson.modules.module_translations),
    },
    subject: {
      id: lesson.modules.subjects.subject_id,
      names: byLanguage(lesson.modules.subjects.subject_translations),
    },
    objectives: byPosition(lesson.objectives).map((objective) => ({
      id: objective.objective_id,
      isWrapUp: objective.is_wrap_up,
      text: byLanguage(
        objective.objective_translations.map((row) => ({
          ...row,
          success_criteria: asList(row.success_criteria),
          common_mistakes: asList(row.common_mistakes),
        })),
      ),
    })),
  };
}

export type LessonDetail = NonNullable<Awaited<ReturnType<typeof getLesson>>>;

export type ModuleOption = {
  id: string;
  subjectId: string;
  subject: string;
  grade: number;
  name: string;
};

// Every module, for choosing where a lesson moves or an import replaces.
export async function listModuleOptions(): Promise<ModuleOption[]> {
  const supabase = await createClient();
  const modules = must(
    await supabase
      .from("modules")
      .select(
        "module_id, grade, position, module_translations(language_id, name), subjects!inner(subject_id, position, deleted_at, subject_translations(language_id, name))",
      )
      .is("deleted_at", null)
      .is("subjects.deleted_at", null)
      .eq("module_translations.language_id", sourceLanguage)
      .eq("subjects.subject_translations.language_id", sourceLanguage),
  );
  return modules
    .map((module) => ({
      id: module.module_id,
      subjectId: module.subjects.subject_id,
      subject: module.subjects.subject_translations[0]?.name ?? "",
      grade: module.grade,
      name: module.module_translations[0]?.name ?? "",
      sort: [module.subjects.position, module.grade, module.position],
    }))
    .sort(
      (a, b) =>
        a.sort[0] - b.sort[0] ||
        a.subject.localeCompare(b.subject) ||
        a.sort[1] - b.sort[1] ||
        a.sort[2] - b.sort[2],
    )
    .map(({ id, subjectId, subject, grade, name }) => ({
      id,
      subjectId,
      subject,
      grade,
      name,
    }));
}

// The whole curriculum with its English text, for planning an import.
export async function getCurriculumForImport(): Promise<ExistingSubject[]> {
  const supabase = await createClient();
  const subjects = must(
    await supabase
      .from("subjects")
      .select(
        `subject_id, position, subject_translations(language_id, name),
         modules(module_id, grade, position, module_translations(language_id, name, description),
           lessons(lesson_id, position, lesson_translations(language_id, name, description),
             objectives(objective_id, position, is_wrap_up,
               objective_translations(language_id, name, statement, success_criteria,
                 common_mistakes, question, marking_guide))))`,
      )
      .is("deleted_at", null)
      .is("modules.deleted_at", null)
      .is("modules.lessons.deleted_at", null)
      .is("modules.lessons.objectives.deleted_at", null)
      .eq("subject_translations.language_id", sourceLanguage)
      .eq("modules.module_translations.language_id", sourceLanguage)
      .eq("modules.lessons.lesson_translations.language_id", sourceLanguage)
      .eq(
        "modules.lessons.objectives.objective_translations.language_id",
        sourceLanguage,
      ),
  );
  return subjects.map((subject) => ({
    id: subject.subject_id,
    name: subject.subject_translations[0]?.name ?? "",
    position: subject.position,
    modules: subject.modules.map((module) => ({
      id: module.module_id,
      grade: module.grade,
      name: module.module_translations[0]?.name ?? "",
      description: module.module_translations[0]?.description ?? null,
      position: module.position,
      lessons: module.lessons.map((lesson) => ({
        id: lesson.lesson_id,
        name: lesson.lesson_translations[0]?.name ?? "",
        description: lesson.lesson_translations[0]?.description ?? null,
        position: lesson.position,
        objectives: lesson.objectives.map((objective) => {
          const text = objective.objective_translations[0];
          return {
            id: objective.objective_id,
            name: text?.name ?? "",
            position: objective.position,
            isWrapUp: objective.is_wrap_up,
            statement: text?.statement ?? "",
            successCriteria: asList(text?.success_criteria),
            commonMistakes: asList(text?.common_mistakes),
            question: text?.question ?? null,
            markingGuide: text?.marking_guide ?? null,
          };
        }),
      })),
    })),
  }));
}
