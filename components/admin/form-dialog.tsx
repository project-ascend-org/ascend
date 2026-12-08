"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const CloseDialogContext = createContext<(() => void) | null>(null);

// Closes the dialog a form is in, or null outside one.
export function useCloseDialog() {
  return useContext(CloseDialogContext);
}

// A dialog for a form. Admin forms inside close it when they save. Wide
// dialogs suit long forms and scroll when they don't fit.
export function FormDialog({
  trigger,
  title,
  description,
  wide = false,
  children,
}: {
  trigger: ReactNode;
  title: string;
  description?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        className={
          wide
            ? "max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 sm:max-w-2xl"
            : "gap-6 p-6 sm:max-w-md"
        }
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <CloseDialogContext value={() => setOpen(false)}>
          {children}
        </CloseDialogContext>
      </DialogContent>
    </Dialog>
  );
}
