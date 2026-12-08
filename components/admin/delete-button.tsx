"use client";

import { Trash2Icon } from "lucide-react";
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
import { FieldError } from "@/components/ui/field";
import type { FormState } from "@/lib/admin/form-state";

// A delete button that asks first. The action either redirects, or returns ok
// when the page stays, or sends back an error to show. With iconOnly the
// label becomes the button's accessible name, for use inside lists.
export function DeleteButton({
  action,
  label,
  title,
  description,
  iconOnly = false,
}: {
  action: () => Promise<FormState>;
  label: string;
  title: string;
  description: string;
  iconOnly?: boolean;
}) {
  const t = useTranslations("Admin");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const result = await action();
      if (result?.ok) {
        toast.success(t("deleted"));
        return;
      }
      if (iconOnly && result?.error) {
        toast.error(t(`errors.${result.error}`));
        return;
      }
      setError(result?.error);
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <AlertDialog>
        <AlertDialogTrigger asChild>
          {iconOnly ? (
            <Button
              variant="ghost"
              size="icon"
              disabled={pending}
              aria-label={label}
              title={label}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2Icon />
            </Button>
          ) : (
            <Button
              variant="destructive"
              size="lg"
              disabled={pending}
              className="w-fit"
            >
              <Trash2Icon />
              {label}
            </Button>
          )}
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>{description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirm}>
              {t("delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {error && <FieldError>{t(`errors.${error}`)}</FieldError>}
    </div>
  );
}
