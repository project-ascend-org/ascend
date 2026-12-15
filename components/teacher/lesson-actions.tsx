"use client";

import {
  EllipsisIcon,
  PlayIcon,
  SkipForwardIcon,
  SquareIcon,
  Undo2Icon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  endLesson,
  skipLesson,
  startLesson,
  type LessonActionResult,
} from "@/lib/teacher/actions";

type LessonProps = { classId: string; lessonId: string; lessonName: string };

// Runs a lesson action, and says so if it fails.
function useLessonAction() {
  const t = useTranslations("Teacher");
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<LessonActionResult>, onDone?: () => void) {
    startTransition(async () => {
      const result = await action();
      if ("error" in result) toast.error(t("errors.failed"));
      else onDone?.();
    });
  }

  return { pending, run };
}

// Starts the lesson. If another lesson is running in the class, it asks
// first, since starting this one ends that one.
export function StartLessonButton({
  classId,
  lessonId,
  lessonName,
  running,
  className,
}: LessonProps & { running?: string; className?: string }) {
  const t = useTranslations("Teacher");
  const { pending, run } = useLessonAction();
  const start = () => run(() => startLesson(classId, lessonId));

  const button = (
    <Button
      variant="success"
      size="lg"
      disabled={pending}
      className={className}
      onClick={running ? undefined : start}
    >
      <PlayIcon />
      {t("start.label")}
    </Button>
  );
  if (!running) return button;

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{button}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("start.confirmTitle", { name: lessonName })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("start.confirmDescription", { running })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="success" onClick={start}>
            {t("start.label")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// Ends the running lesson after asking, then shows how it went.
export function EndLessonButton({
  classId,
  lessonId,
  lessonName,
  className,
}: LessonProps & { className?: string }) {
  const t = useTranslations("Teacher");
  const { pending, run } = useLessonAction();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="danger"
          size="lg"
          disabled={pending}
          className={className}
        >
          <SquareIcon />
          {t("end.label")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("end.confirmTitle", { name: lessonName })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("end.confirmDescription")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant="danger"
            onClick={() => run(() => endLesson(classId, lessonId))}
          >
            {t("end.label")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// More actions for a lesson. Skipping is tucked in here and asks first, so it
// isn't pressed by mistake, and it can be undone.
export function LessonMenu({
  classId,
  lessonId,
  lessonName,
  skipped,
}: LessonProps & { skipped: boolean }) {
  const t = useTranslations("Teacher");
  const { pending, run } = useLessonAction();
  const [confirming, setConfirming] = useState(false);

  const undo = () =>
    run(
      () => skipLesson(classId, lessonId, false),
      () => toast.success(t("skip.undone", { name: lessonName })),
    );
  const skip = () =>
    run(
      () => skipLesson(classId, lessonId, true),
      () =>
        toast.success(t("skip.done", { name: lessonName }), {
          action: { label: t("skip.undo"), onClick: undo },
        }),
    );

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon-lg"
            disabled={pending}
            aria-label={t("moreActions")}
            title={t("moreActions")}
          >
            <EllipsisIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {skipped ? (
            <DropdownMenuItem onSelect={undo}>
              <Undo2Icon />
              {t("skip.undo")}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => setConfirming(true)}>
              <SkipForwardIcon />
              {t("skip.label")}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("skip.confirmTitle", { name: lessonName })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("skip.confirmDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={skip}>
              {t("skip.label")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
