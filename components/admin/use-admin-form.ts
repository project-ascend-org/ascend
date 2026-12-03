"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  type FormEvent,
} from "react";

// Runs a form action without React's automatic form reset, so a form keeps
// what was typed when the server reports a mistake. With resetOnSuccess, the
// form clears after a successful save.
export function useAdminForm<State extends object>(
  action: (state: Awaited<State>, formData: FormData) => Promise<State>,
  initialState: Awaited<State>,
  { resetOnSuccess = false } = {},
) {
  const [state, formAction, pending] = useActionState<State, FormData>(
    action,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (resetOnSuccess && "ok" in state && state.ok) formRef.current?.reset();
  }, [resetOnSuccess, state]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return { state, pending, formProps: { ref: formRef, onSubmit } };
}
