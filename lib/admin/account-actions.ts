"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { newPasswordSchema, usernameToEmail } from "@/lib/auth/credentials";
import { requireRole } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  accountRoles,
  accountSchema,
  newAccountSchema,
  readAccountForm,
} from "./accounts";
import { fieldErrorsFrom, type FormState } from "./form-state";

// Sign-in users and profiles are written with the secret key, because only
// the server may change them. Class memberships use the admin's own session.
// Logs carry profile ids and error codes only, never usernames or names.

const usernameTaken: FormState = { fieldErrors: { username: "usernameTaken" } };

function failed(action: string, profileId: string | null, code?: string) {
  console.error(`${action} failed`, { profileId, code });
  return { error: "failed" } satisfies FormState;
}

async function isUsernameTaken(username: string, exceptProfileId?: string) {
  const supabase = await createClient();
  let query = supabase
    .from("profiles")
    .select("profile_id", { count: "exact", head: true })
    .eq("username", username);
  if (exceptProfileId) query = query.neq("profile_id", exceptProfileId);
  const { count } = await query;
  return (count ?? 0) > 0;
}

// The account's role, or null when it isn't a student or teacher the admin
// may manage.
async function managedRole(profileId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("profile_id", profileId)
    .in("role", accountRoles)
    .maybeSingle();
  return data?.role ?? null;
}

export async function createAccount(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const parsed = newAccountSchema.safeParse(readAccountForm(formData));
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };
  const account = parsed.data;

  if (await isUsernameTaken(account.username)) return usernameTaken;

  const admin = createAdminClient();
  const { data: created, error: createError } =
    await admin.auth.admin.createUser({
      email: usernameToEmail(account.username),
      password: account.password,
      email_confirm: true,
    });
  if (createError?.code === "email_exists") return usernameTaken;
  if (createError?.code === "weak_password") {
    return { fieldErrors: { password: "password" } };
  }
  if (createError) return failed("Creating account", null, createError.code);
  const profileId = created.user.id;

  // A failed step removes the sign-in user, so no half-made account is left.
  const undo = async (step: string, code?: string) => {
    await admin.auth.admin.deleteUser(profileId);
    return failed(step, profileId, code);
  };

  const { error: profileError } = await admin.from("profiles").insert({
    profile_id: profileId,
    username: account.username,
    full_name: account.fullName,
    role: account.role,
    language_id: account.languageId,
  });
  if (profileError) return undo("Creating profile", profileError.code);

  if (account.classIds.length > 0) {
    const supabase = await createClient();
    const { error: classError } = await supabase.from("profile_classes").insert(
      account.classIds.map((class_id) => ({
        profile_id: profileId,
        class_id,
      })),
    );
    if (classError) return undo("Assigning classes", classError.code);
  }

  redirect(`/admin/accounts/${profileId}`);
}

export async function updateAccount(
  profileId: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const parsed = accountSchema.safeParse(readAccountForm(formData));
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };
  const account = parsed.data;

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("profiles")
    .select("username, profile_classes(class_id)")
    .eq("profile_id", profileId)
    .in("role", accountRoles)
    .maybeSingle();
  if (!current) return failed("Updating account", profileId, "not_found");

  const admin = createAdminClient();
  const usernameChanged = account.username !== current.username;
  if (usernameChanged) {
    if (await isUsernameTaken(account.username, profileId)) {
      return usernameTaken;
    }
    const { error } = await admin.auth.admin.updateUserById(profileId, {
      email: usernameToEmail(account.username),
      email_confirm: true,
    });
    if (error?.code === "email_exists") return usernameTaken;
    if (error) return failed("Changing username", profileId, error.code);
  }

  // A role change reaches the user's sign-in token when it next refreshes.
  const { error: profileError } = await admin
    .from("profiles")
    .update({
      username: account.username,
      full_name: account.fullName,
      role: account.role,
      language_id: account.languageId,
      // Preferences are for students only.
      example_preferences:
        account.role === "student" ? account.examplePreferences : null,
      delivery_preferences:
        account.role === "student" ? account.deliveryPreferences : null,
      // Reaches the user's devices when they next sign in.
      theme: account.theme,
    })
    .eq("profile_id", profileId);
  if (profileError) {
    if (usernameChanged) {
      await admin.auth.admin.updateUserById(profileId, {
        email: usernameToEmail(current.username),
        email_confirm: true,
      });
    }
    if (profileError.code === "23505") return usernameTaken;
    return failed("Updating profile", profileId, profileError.code);
  }

  const currentClassIds = current.profile_classes.map(
    ({ class_id }) => class_id,
  );
  const removed = currentClassIds.filter(
    (id) => !account.classIds.includes(id),
  );
  const added = account.classIds.filter((id) => !currentClassIds.includes(id));
  if (removed.length > 0) {
    const { error } = await supabase
      .from("profile_classes")
      .delete()
      .eq("profile_id", profileId)
      .in("class_id", removed);
    if (error) return failed("Removing classes", profileId, error.code);
  }
  if (added.length > 0) {
    const { error } = await supabase
      .from("profile_classes")
      .insert(added.map((class_id) => ({ profile_id: profileId, class_id })));
    if (error) return failed("Adding classes", profileId, error.code);
  }

  refresh();
  return { ok: true };
}

export async function setPassword(
  profileId: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole("admin");
  const password = newPasswordSchema.safeParse(formData.get("password"));
  if (!password.success) return { fieldErrors: { password: "password" } };
  if (!(await managedRole(profileId))) {
    return failed("Setting password", profileId, "not_found");
  }

  const { error } = await createAdminClient().auth.admin.updateUserById(
    profileId,
    { password: password.data },
  );
  if (error?.code === "weak_password") {
    return { fieldErrors: { password: "password" } };
  }
  if (error) return failed("Setting password", profileId, error.code);

  return { ok: true };
}

// Deleting the sign-in user ends all of the user's sessions, then removes
// their profile, class memberships, chats and progress.
export async function deleteAccount(profileId: string): Promise<FormState> {
  await requireRole("admin");
  if (!(await managedRole(profileId))) {
    return failed("Deleting account", profileId, "not_found");
  }

  const { error } = await createAdminClient().auth.admin.deleteUser(profileId);
  if (error) return failed("Deleting account", profileId, error.code);

  redirect("/admin/accounts");
}
