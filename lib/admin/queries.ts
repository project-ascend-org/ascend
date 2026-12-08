import "server-only";
import type { PostgrestError } from "@supabase/supabase-js";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { accountRoles } from "./accounts";

// Reads for the admin area. They use the admin's own session, so access rules
// still apply. Pages call requireRole("admin") before any of them.

// Ids come from the address, so anything that isn't a uuid is not found.
function isId(id: string) {
  return z.uuid().safeParse(id).success;
}

// The data of a successful query. A failed query throws, which shows the
// error page.
function must<Result extends { data: unknown; error: PostgrestError | null }>(
  result: Result,
): Extract<Result, { error: null }>["data"] {
  if (result.error) throw new Error(`Admin query failed: ${result.error.code}`);
  return result.data;
}

export async function listSchools() {
  const supabase = await createClient();
  const schools = must(
    await supabase
      .from("schools")
      .select("school_id, name, classes(count)")
      .order("name"),
  );
  return schools.map(({ classes, ...school }) => ({
    ...school,
    classCount: classes[0]?.count ?? 0,
  }));
}

export async function getSchool(schoolId: string) {
  if (!isId(schoolId)) return null;
  const supabase = await createClient();
  const school = must(
    await supabase
      .from("schools")
      .select(
        "school_id, name, classes(class_id, name, grade, profile_classes(count))",
      )
      .eq("school_id", schoolId)
      .order("grade", { referencedTable: "classes" })
      .order("name", { referencedTable: "classes" })
      .maybeSingle(),
  );
  if (!school) return null;
  return {
    ...school,
    classes: school.classes.map(({ profile_classes, ...schoolClass }) => ({
      ...schoolClass,
      memberCount: profile_classes[0]?.count ?? 0,
    })),
  };
}

export async function getClass(classId: string) {
  if (!isId(classId)) return null;
  const supabase = await createClient();
  const schoolClass = must(
    await supabase
      .from("classes")
      .select(
        "class_id, name, grade, schools(school_id, name), profile_classes(profiles(profile_id, username, full_name, role))",
      )
      .eq("class_id", classId)
      .maybeSingle(),
  );
  if (!schoolClass) return null;

  const members = schoolClass.profile_classes
    .map(({ profiles }) => profiles)
    .sort((a, b) => a.full_name.localeCompare(b.full_name));
  return {
    ...schoolClass,
    teachers: members.filter(({ role }) => role === "teacher"),
    students: members.filter(({ role }) => role === "student"),
  };
}

// Every class with its school and how many teachers and students it has,
// sorted by school, grade and name.
export async function listClasses() {
  const supabase = await createClient();
  const classes = must(
    await supabase
      .from("classes")
      .select(
        "class_id, name, grade, schools(school_id, name), profile_classes(profiles(role))",
      ),
  );
  const count = (
    members: { profiles: { role: string } }[],
    role: "teacher" | "student",
  ) => members.filter(({ profiles }) => profiles.role === role).length;
  return classes
    .map(({ class_id, name, grade, schools, profile_classes }) => ({
      classId: class_id,
      name,
      grade,
      schoolId: schools.school_id,
      schoolName: schools.name,
      teacherCount: count(profile_classes, "teacher"),
      studentCount: count(profile_classes, "student"),
    }))
    .sort(
      (a, b) =>
        a.schoolName.localeCompare(b.schoolName) ||
        a.grade - b.grade ||
        a.name.localeCompare(b.name),
    );
}

export type ClassOption = {
  classId: string;
  className: string;
  grade: number;
  schoolId: string;
  schoolName: string;
};

// Every class, sorted by school, grade and name, for class pickers and
// filters.
export async function listClassOptions(): Promise<ClassOption[]> {
  const supabase = await createClient();
  const classes = must(
    await supabase
      .from("classes")
      .select("class_id, name, grade, schools(school_id, name)"),
  );
  return classes
    .map(({ class_id, name, grade, schools }) => ({
      classId: class_id,
      className: name,
      grade,
      schoolId: schools.school_id,
      schoolName: schools.name,
    }))
    .sort(
      (a, b) =>
        a.schoolName.localeCompare(b.schoolName) ||
        a.grade - b.grade ||
        a.className.localeCompare(b.className),
    );
}

// Every student and teacher with their class ids. Filtering happens in the
// page, which is fine at pilot size.
export async function listAccounts() {
  const supabase = await createClient();
  return must(
    await supabase
      .from("profiles")
      .select(
        "profile_id, username, full_name, role, profile_classes(class_id)",
      )
      .in("role", accountRoles)
      .order("full_name"),
  );
}

export async function getAccount(profileId: string) {
  if (!isId(profileId)) return null;
  const supabase = await createClient();
  return must(
    await supabase
      .from("profiles")
      .select("*, profile_classes(class_id)")
      .eq("profile_id", profileId)
      .in("role", accountRoles)
      .maybeSingle(),
  );
}

// The signed-in admin's name, for the side menu. Null for anyone else.
export async function getAdminProfile() {
  const user = await getSessionUser();
  if (user?.role !== "admin") return null;
  const supabase = await createClient();
  return must(
    await supabase
      .from("profiles")
      .select("full_name, username")
      .eq("profile_id", user.id)
      .maybeSingle(),
  );
}

// Counts for the overview page.
export async function getOverviewCounts() {
  const supabase = await createClient();
  const count = async (
    query: PromiseLike<{ count: number | null; error: PostgrestError | null }>,
  ) => {
    const { count, error } = await query;
    if (error) throw new Error(`Admin query failed: ${error.code}`);
    return count ?? 0;
  };
  const head = { count: "exact", head: true } as const;
  const [schools, classes, students, teachers, subjects, lessons] =
    await Promise.all([
      count(supabase.from("schools").select("*", head)),
      count(supabase.from("classes").select("*", head)),
      count(supabase.from("profiles").select("*", head).eq("role", "student")),
      count(supabase.from("profiles").select("*", head).eq("role", "teacher")),
      count(supabase.from("subjects").select("*", head).is("deleted_at", null)),
      count(supabase.from("lessons").select("*", head).is("deleted_at", null)),
    ]);
  return { schools, classes, students, teachers, subjects, lessons };
}
