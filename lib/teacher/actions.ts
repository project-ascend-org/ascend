"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

// Lesson changes from the teacher area. They use the teacher's own session,
// and the database functions refuse anyone who doesn't teach the class.

export type LessonActionResult = { ok: true } | { error: "failed" };

const lessonIds = z.object({ classId: z.uuid(), lessonId: z.uuid() });

async function callLessonFunction(
  name: "start_lesson" | "end_lesson",
  classId: string,
  lessonId: string,
) {
  await requireRole("teacher");
  if (!lessonIds.safeParse({ classId, lessonId }).success) return false;
  const supabase = await createClient();
  const { error } = await supabase.rpc(name, {
    lesson: lessonId,
    class: classId,
  });
  if (error) console.error(`${name} failed`, { code: error.code });
  return !error;
}

// Starts a lesson for the class. Any other lesson running there ends.
export async function startLesson(
  classId: string,
  lessonId: string,
): Promise<LessonActionResult> {
  if (!(await callLessonFunction("start_lesson", classId, lessonId))) {
    return { error: "failed" };
  }
  refresh();
  return { ok: true };
}

// Ends a running lesson, then shows the class's page with how it went.
export async function endLesson(
  classId: string,
  lessonId: string,
): Promise<LessonActionResult> {
  if (!(await callLessonFunction("end_lesson", classId, lessonId))) {
    return { error: "failed" };
  }
  redirect(`/teacher/${classId}?ended=${lessonId}`);
}

// Skips a lesson the class hasn't started, or takes the skip back.
export async function skipLesson(
  classId: string,
  lessonId: string,
  skipped: boolean,
): Promise<LessonActionResult> {
  await requireRole("teacher");
  if (!lessonIds.safeParse({ classId, lessonId }).success) {
    return { error: "failed" };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("skip_lesson", {
    lesson: lessonId,
    class: classId,
    skipped: skipped === true,
  });
  if (error) {
    console.error("skip_lesson failed", { code: error.code });
    return { error: "failed" };
  }
  refresh();
  return { ok: true };
}
