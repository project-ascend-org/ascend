"use server";

import { usernameToEmail } from "@/lib/auth/credentials";
import { requireRole } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  checkImportRows,
  readImportFile,
  type ImportAccount,
  type ImportMistake,
} from "./import";
import { listClassOptions } from "./queries";

export type ImportState = {
  mistakes?: ImportMistake[];
  error?: "noFile" | "tooLarge" | "failed";
  created?: number;
};

const maxFileBytes = 1024 * 1024;

// Sign-in users created at once. Enough to be quick without flooding Auth.
const batchSize = 5;

// Usernames per lookup, to keep each request's URL short.
const lookupSize = 100;

async function takenUsernames(usernames: string[]) {
  const supabase = await createClient();
  const taken = new Set<string>();
  for (let i = 0; i < usernames.length; i += lookupSize) {
    const { data, error } = await supabase
      .from("profiles")
      .select("username")
      .in("username", usernames.slice(i, i + lookupSize));
    if (error) throw new Error(`Username lookup failed: ${error.code}`);
    data.forEach(({ username }) => taken.add(username));
  }
  return taken;
}

// Checks the whole file first and creates nothing while it has mistakes. If
// creating fails partway, every account this import made is removed.
export async function importAccounts(
  _previous: ImportState,
  formData: FormData,
): Promise<ImportState> {
  await requireRole("admin");
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "noFile" };
  if (file.size > maxFileBytes) return { error: "tooLarge" };

  const read = readImportFile(await file.text());
  if ("mistakes" in read) return { mistakes: read.mistakes };

  const usernames = read.rows.map(({ values }) =>
    values.username.trim().toLowerCase(),
  );
  const checked = checkImportRows(read.rows, {
    takenUsernames: await takenUsernames(usernames),
    classes: await listClassOptions(),
  });
  if ("mistakes" in checked) return { mistakes: checked.mistakes };

  return createAccounts(checked.accounts);
}

async function createAccounts(accounts: ImportAccount[]): Promise<ImportState> {
  const admin = createAdminClient();
  const created: { account: ImportAccount; profileId: string }[] = [];

  const undo = async (step: string, code?: string): Promise<ImportState> => {
    console.error(`Import failed at ${step}`, {
      code,
      created: created.length,
    });
    for (const { profileId } of created) {
      await admin.auth.admin.deleteUser(profileId);
    }
    return { error: "failed" };
  };

  for (let i = 0; i < accounts.length; i += batchSize) {
    const batch = accounts.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map((account) =>
        admin.auth.admin.createUser({
          email: usernameToEmail(account.username),
          password: account.password,
          email_confirm: true,
        }),
      ),
    );
    results.forEach(({ data }, index) => {
      if (data.user) {
        created.push({ account: batch[index], profileId: data.user.id });
      }
    });

    const failedResult = results.findIndex(({ error }) => error);
    if (failedResult !== -1) {
      const { error } = results[failedResult];
      // Someone took the username after the check.
      if (error?.code === "email_exists") {
        await undo("sign-in users", error.code);
        return {
          mistakes: [
            {
              line: batch[failedResult].line,
              problem: "usernameTaken",
              value: batch[failedResult].username,
            },
          ],
        };
      }
      return undo("sign-in users", error?.code);
    }
  }

  const { error: profileError } = await admin.from("profiles").insert(
    created.map(({ account, profileId }) => ({
      profile_id: profileId,
      username: account.username,
      full_name: account.fullName,
      role: account.role,
      language_id: account.languageId,
    })),
  );
  if (profileError) return undo("profiles", profileError.code);

  const supabase = await createClient();
  const { error: classError } = await supabase.from("profile_classes").insert(
    created.map(({ account, profileId }) => ({
      profile_id: profileId,
      class_id: account.classId,
    })),
  );
  if (classError) return undo("classes", classError.code);

  return { created: created.length };
}
