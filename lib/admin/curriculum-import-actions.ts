"use server";

import { createHash } from "node:crypto";
import { refresh } from "next/cache";
import { requireRole } from "@/lib/auth/session";
import type { Json } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import {
  planImport,
  readCurriculumFile,
  type CurriculumMistake,
  type ImportPreview,
  type ImportScope,
} from "./curriculum-import";
import { getCurriculumForImport } from "./curriculum-queries";
import { countStaleTranslations } from "./curriculum-translation";

export type CurriculumImportState = {
  ok?: boolean;
  error?: "noFile" | "tooLarge" | "scope" | "failed";
  mistakes?: CurriculumMistake[];
  // What importing the file would change. The admin imports it with the same
  // file, mode and scope, which previewKey stands for.
  preview?: ImportPreview;
  previewKey?: string;
  // The file changed after it was checked, so this is a new preview.
  changed?: boolean;
  // After an import: how many groups of items wait for translation.
  translations?: number;
  imported?: { added: number; updated: number; removed: number };
};

// Just under the server action body limit in next.config.ts.
const maxFileBytes = 9 * 1024 * 1024;

function readScope(value: FormDataEntryValue | null): ImportScope | null {
  if (value === "all") return { kind: "all" };
  const match = /^(subject|module):([0-9a-f-]{36})$/.exec(String(value ?? ""));
  return match
    ? { kind: match[1] as "subject" | "module", id: match[2] }
    : null;
}

// Checks a curriculum CSV and shows what importing it would change, or
// imports it once the admin has seen that. Nothing is written while the file
// has mistakes, and the import is written in one transaction.
export async function importCurriculum(
  _previous: CurriculumImportState,
  formData: FormData,
): Promise<CurriculumImportState> {
  await requireRole("admin");
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "noFile" };
  if (file.size > maxFileBytes) return { error: "tooLarge" };
  const mode = formData.get("mode") === "replace" ? "replace" : "add";
  const scope = mode === "replace" ? readScope(formData.get("scope")) : null;
  if (mode === "replace" && !scope) return { error: "scope" };

  const text = await file.text();
  const read = readCurriculumFile(text);
  if ("mistakes" in read) return { mistakes: read.mistakes };

  let plan: ReturnType<typeof planImport>;
  try {
    plan = planImport(await getCurriculumForImport(), read.subjects, {
      mode,
      scope: scope ?? { kind: "all" },
      newId: () => crypto.randomUUID(),
    });
  } catch (error) {
    console.error("Planning curriculum import failed", {
      error: error instanceof Error ? error.name : "unknown",
    });
    return { error: scope ? "scope" : "failed" };
  }
  if ("mistakes" in plan) return { mistakes: plan.mistakes };

  const previewKey = createHash("sha256")
    .update(JSON.stringify([text, mode, scope]))
    .digest("hex");
  const shown = formData.get("preview_key");
  if (formData.get("intent") !== "apply" || shown !== previewKey) {
    return {
      preview: plan.preview,
      previewKey,
      changed: formData.get("intent") === "apply",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("apply_curriculum_import", {
    changes: plan.changes as unknown as Json,
  });
  if (error) {
    console.error("Curriculum import failed", { code: error.code });
    return { error: "failed" };
  }

  let translations = 0;
  try {
    translations = await countStaleTranslations();
  } catch {
    // The banner on the curriculum page picks them up instead.
  }
  refresh();
  return {
    ok: true,
    translations,
    imported: {
      added: plan.preview.added.length,
      updated: plan.preview.updated.length,
      removed: plan.preview.removed.length,
    },
  };
}
