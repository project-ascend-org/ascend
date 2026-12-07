"use client";

import { useTranslations } from "next-intl";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  type FormEvent,
} from "react";
import { toast } from "sonner";
import { useCloseDialog } from "./form-dialog";

// Runs a form action without React's automatic form reset, so a form keeps
// what was typed when the server reports a mistake. A successful save shows a
// toast and closes the dialog the form is in. With resetOnSuccess, the form
// also clears.
export function useAdminForm<State extends object>(
  action: (state: Awaited<State>, formData: FormData) => Promise<State>,
  initialState: Awaited<State>,
  {
    resetOnSuccess = false,
    successMessage,
  }: { resetOnSuccess?: boolean; successMessage?: string } = {},
) {
  const t = useTranslations("Admin");
  const closeDialog = useCloseDialog();
  const [state, formAction, pending] = useActionState<State, FormData>(
    action,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!("ok" in state && state.ok)) return;
    if (resetOnSuccess) formRef.current?.reset();
    toast.success(successMessage ?? t("saved"));
    closeDialog?.();
    // Runs once for each result the action sends back.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return { state, pending, formProps: { ref: formRef, onSubmit } };
}
