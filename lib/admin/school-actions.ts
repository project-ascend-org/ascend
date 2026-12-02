"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { fieldErrorsFrom, type FormState } from "./form-state";

// Schools and classes are written with the admin's own session, so access
// rules still apply.

const nameSchema = z.string().trim().min(1).max(100);

const classSchema = z.object({
  name: nameSchema,
  grade: z.coerce.number().int().min(7).max(12),
});

// Postgres refuses to delete a row that other rows still point to.
const stillInUse = "23503";

function failed(action: string, code: string): FormState {
  console.error(`${action} failed`, { code });
  return { error: "failed" };
}

export async function createSchool(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const name = nameSchema.safeParse(formData.get("name"));
  if (!name.success) return { fieldErrors: { name: "name" } };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schools")
    .insert({ name: name.data })
    .select("school_id")
    .single();
  if (error) return failed("Creating school", error.code);

  redirect(`/admin/schools/${data.school_id}`);
}

export async function renameSchool(
  schoolId: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const name = nameSchema.safeParse(formData.get("name"));
  if (!name.success) return { fieldErrors: { name: "name" } };

  const supabase = await createClient();
  const { error } = await supabase
    .from("schools")
    .update({ name: name.data })
    .eq("school_id", schoolId);
  if (error) return failed("Renaming school", error.code);

  refresh();
  return { ok: true };
}

export async function deleteSchool(schoolId: string): Promise<FormState> {
  await requireRole("admin");
  const supabase = await createClient();
  const { error } = await supabase
    .from("schools")
    .delete()
    .eq("school_id", schoolId);
  if (error?.code === stillInUse) return { error: "schoolNotEmpty" };
  if (error) return failed("Deleting school", error.code);

  redirect("/admin/schools");
}

export async function createClass(
  schoolId: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const parsed = classSchema.safeParse({
    name: formData.get("name"),
    grade: formData.get("grade"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase
    .from("classes")
    .insert({ school_id: schoolId, ...parsed.data });
  if (error) return failed("Creating class", error.code);

  refresh();
  return { ok: true };
}

export async function updateClass(
  classId: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const parsed = classSchema.safeParse({
    name: formData.get("name"),
    grade: formData.get("grade"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase
    .from("classes")
    .update(parsed.data)
    .eq("class_id", classId);
  if (error) return failed("Updating class", error.code);

  refresh();
  return { ok: true };
}

export async function deleteClass(
  classId: string,
  schoolId: string,
): Promise<FormState> {
  await requireRole("admin");
  const supabase = await createClient();
  const { error } = await supabase
    .from("classes")
    .delete()
    .eq("class_id", classId);
  if (error?.code === stillInUse) return { error: "classNotEmpty" };
  if (error) return failed("Deleting class", error.code);

  redirect(`/admin/schools/${schoolId}`);
}
