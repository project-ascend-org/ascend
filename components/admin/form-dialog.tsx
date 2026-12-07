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

// A dialog for a small form. Admin forms inside close it when they save.
export function FormDialog({
  trigger,
  title,
  description,
  children,
}: {
  trigger: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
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
