import { getTranslations } from "next-intl/server";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

export default async function AdminPage() {
  await requireRole("admin");
  const t = await getTranslations("Areas");

  return (
    <main className="flex flex-1 flex-col gap-6 p-4">
      <h1>{t("admin")}</h1>
    </main>
  );
}
