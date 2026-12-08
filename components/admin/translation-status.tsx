"use client";

import { LanguagesIcon, LoaderCircleIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { translateWaiting } from "@/lib/admin/curriculum-actions";

type Status = "waiting" | "running" | "failed" | "done";

// Shows curriculum that still needs translating and translates it in batches,
// with a progress bar. After an import it starts by itself.
export function TranslationStatus({
  initialCount,
  autoStart = false,
}: {
  initialCount: number;
  autoStart?: boolean;
}) {
  const t = useTranslations("Admin.translation");
  const router = useRouter();
  const [status, setStatus] = useState<Status>(
    autoStart && initialCount > 0 ? "running" : "waiting",
  );
  const [total, setTotal] = useState(initialCount);
  const [remaining, setRemaining] = useState(initialCount);
  // Each batch is one run of the effect below; the count starts the next.
  const [batch, setBatch] = useState(0);
  const [failedInARow, setFailedInARow] = useState(0);

  useEffect(() => {
    if (status !== "running") return;
    let cancelled = false;
    void translateWaiting().then((result) => {
      if (cancelled) return;
      const failures =
        result.remaining < 0 ? 3 : result.failed > 0 ? failedInARow + 1 : 0;
      // Three failing batches in a row stop, so a broken key or an outage
      // doesn't loop forever.
      if (failures >= 3) {
        setStatus("failed");
        router.refresh();
        return;
      }
      setFailedInARow(failures);
      setRemaining(result.remaining);
      setTotal((value) => Math.max(value, result.remaining));
      if (result.remaining === 0) {
        setStatus("done");
        router.refresh();
      } else {
        setBatch((value) => value + 1);
      }
    });
    return () => {
      cancelled = true;
    };
    // failedInARow is read for the batch that just finished, not watched.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, batch]);

  function start() {
    setFailedInARow(0);
    setStatus("running");
  }

  if (status === "done" || total === 0) {
    return status === "done" ? (
      <p role="status" className="sr-only">
        {t("done")}
      </p>
    ) : null;
  }

  const percent =
    total > 0 ? Math.round(((total - remaining) / total) * 100) : 0;

  return (
    <Card role="status" className="bg-secondary/60 border-none shadow-none">
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="bg-background text-primary flex size-10 shrink-0 items-center justify-center rounded-full">
          {status === "running" ? (
            <LoaderCircleIcon className="size-5 animate-spin" />
          ) : (
            <LanguagesIcon className="size-5" />
          )}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p className="font-medium">
            {status === "running"
              ? t("running", { count: remaining })
              : status === "failed"
                ? t("failed", { count: remaining })
                : t("waiting", { count: remaining })}
          </p>
          {status === "running" ? (
            <Progress
              value={percent}
              aria-label={t("progress")}
              className="h-2"
            />
          ) : (
            <p className="text-muted-foreground text-sm">{t("description")}</p>
          )}
        </div>
        {status !== "running" && (
          <Button size="lg" onClick={start} className="w-fit">
            {status === "failed" ? t("retry") : t("start")}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
