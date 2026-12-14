import { BookMarkedIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHeader, PageMain } from "@/components/page-layout";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { requireRole } from "@/lib/auth/session";

// Reads the session, so the page waits for the request.
export const instant = false;

// The teacher toolkit. Its guides come in a later slice.
export default async function ToolkitPage() {
  await requireRole("teacher");
  const t = await getTranslations("Teacher.toolkit");

  return (
    <PageMain>
      <PageHeader title={t("title")} description={t("description")} />
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BookMarkedIcon />
          </EmptyMedia>
          <EmptyTitle>{t("soon")}</EmptyTitle>
          <EmptyDescription>{t("soonDescription")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </PageMain>
  );
}
