import "server-only";
import type { PostgrestError } from "@supabase/supabase-js";
import { cache } from "react";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { inLanguage, type LessonRun } from "./lessons";

// Reads for the teacher area. They use the teacher's own session, so access
// rules keep them to their own classes. Pages call requireRole("teacher")
// first. Curriculum text comes in the given language, or else English.

// Ids come from the address, so anything that isn't a uuid is not found.
function isId(id: string) {
  return z.uuid().safeParse(id).success;
}

// The data of a successful query. A failed query throws, which shows the
// error page.
function must<Result extends { data: unknown; error: PostgrestError | null }>(
  result: Result,
): Extract<Result, { error: null }>["data"] {
  if (result.error) {
    throw new Error(`Teacher query failed: ${result.error.code}`);
  }
  return result.data;
}

function byPosition<Item extends { position: number }>(items: Item[]) {
  return [...items].sort((a, b) => a.position - b.position);
}

function asList(value: unknown) {
  return Array.isArray(value) ? value.map(String) : [];
}

export async function getTeacherProfile() {
  const user = await getSessionUser();
  if (user?.role !== "teacher") return null;
  const supabase = await createClient();
  return must(
    await supabase
      .from("profiles")
      .select("full_name, username")
      .eq("profile_id", user.id)
      .maybeSingle(),
  );
}

// The teacher's classes, with the lesson running in each.
export const listTeacherClasses = cache(async (language: string) => {
  const supabase = await createClient();
  const classes = must(
    await supabase
      .from("classes")
      .select(
        `class_id, name, grade, schools(name),
         lesson_classes(lessons(lesson_translations(language_id, name)))`,
      )
      .eq("lesson_classes.is_active", true)
      .order("grade")
      .order("name"),
  );
  return classes.map((row) => ({
    id: row.class_id,
    name: row.name,
    grade: row.grade,
    school: row.schools.name,
    runningLesson:
      inLanguage(
        row.lesson_classes[0]?.lessons.lesson_translations ?? [],
        language,
      )?.name ?? null,
  }));
});

export type TeacherClass = Awaited<
  ReturnType<typeof listTeacherClasses>
>[number];

export async function getTeacherClass(classId: string) {
  if (!isId(classId)) return null;
  const supabase = await createClient();
  const row = must(
    await supabase
      .from("classes")
      .select("class_id, name, grade, schools(name, time_zone)")
      .eq("class_id", classId)
      .maybeSingle(),
  );
  if (!row) return null;
  return {
    id: row.class_id,
    name: row.name,
    grade: row.grade,
    school: row.schools.name,
    timeZone: row.schools.time_zone,
  };
}

// What the class has done with each lesson it has started or skipped.
export async function listLessonRuns(classId: string): Promise<LessonRun[]> {
  const supabase = await createClient();
  const rows = must(
    await supabase
      .from("lesson_classes")
      .select("lesson_id, is_active, started_at, ended_at, skipped_at")
      .eq("class_id", classId),
  );
  return rows.map((row) => ({
    lessonId: row.lesson_id,
    isActive: row.is_active,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    skippedAt: row.skipped_at,
  }));
}

// One grade's curriculum: each subject with lessons in that grade, and its
// modules and lessons in teaching order.
export async function getGradeCurriculum(grade: number, language: string) {
  const supabase = await createClient();
  const subjects = must(
    await supabase
      .from("subjects")
      .select(
        `subject_id, subject_translations(language_id, name),
         modules(module_id, position, module_translations(language_id, name),
           lessons(lesson_id, position, lesson_translations(language_id, name, description),
             objectives(count)))`,
      )
      .eq("modules.grade", grade)
      .order("position")
      .order("created_at"),
  );
  return subjects
    .map((subject) => {
      const modules = byPosition(subject.modules).map((module, index) => ({
        id: module.module_id,
        number: index + 1,
        name: inLanguage(module.module_translations, language)?.name ?? "",
        lessons: byPosition(module.lessons).map((lesson, index) => {
          const text = inLanguage(lesson.lesson_translations, language);
          return {
            id: lesson.lesson_id,
            number: index + 1,
            name: text?.name ?? "",
            description: text?.description ?? null,
            objectiveCount: lesson.objectives[0]?.count ?? 0,
          };
        }),
      }));
      return {
        id: subject.subject_id,
        name: inLanguage(subject.subject_translations, language)?.name ?? "",
        modules,
        lessonIds: modules.flatMap(({ lessons }) =>
          lessons.map(({ id }) => id),
        ),
      };
    })
    .filter((subject) => subject.lessonIds.length > 0);
}

export type GradeSubject = Awaited<
  ReturnType<typeof getGradeCurriculum>
>[number];

// A lesson with its place in the curriculum and its objectives.
export async function getTeacherLesson(lessonId: string, language: string) {
  if (!isId(lessonId)) return null;
  const supabase = await createClient();
  const lesson = must(
    await supabase
      .from("lessons")
      .select(
        `lesson_id, lesson_translations(language_id, name, description),
         modules(grade, module_translations(language_id, name),
           subjects(subject_id, subject_translations(language_id, name))),
         objectives(objective_id, position, is_wrap_up,
           objective_translations(language_id, name, statement, success_criteria))`,
      )
      .eq("lesson_id", lessonId)
      .maybeSingle(),
  );
  if (!lesson?.modules?.subjects) return null;
  const text = inLanguage(lesson.lesson_translations, language);
  return {
    id: lesson.lesson_id,
    name: text?.name ?? "",
    description: text?.description ?? null,
    grade: lesson.modules.grade,
    module:
      inLanguage(lesson.modules.module_translations, language)?.name ?? "",
    subjectId: lesson.modules.subjects.subject_id,
    subject:
      inLanguage(lesson.modules.subjects.subject_translations, language)
        ?.name ?? "",
    objectives: byPosition(lesson.objectives).map((objective) => {
      const text = inLanguage(objective.objective_translations, language);
      return {
        id: objective.objective_id,
        isWrapUp: objective.is_wrap_up,
        name: text?.name ?? "",
        statement: text?.statement ?? "",
        successCriteria: asList(text?.success_criteria),
      };
    }),
  };
}

export type TeacherLesson = NonNullable<
  Awaited<ReturnType<typeof getTeacherLesson>>
>;
