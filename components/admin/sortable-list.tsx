"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { reorderCurriculum } from "@/lib/admin/curriculum-actions";
import type { CurriculumKind } from "@/lib/admin/curriculum";
import { cn } from "@/lib/utils";

export type SortableItem = {
  id: string;
  // Read out while dragging, so it should be the item's name.
  label: string;
  node: ReactNode;
  // Stays where it is, such as a lesson's wrap-up, which is always last.
  fixed?: boolean;
};

function SortableRow({
  item,
  handleLabel,
}: {
  item: SortableItem;
  handleLabel: string;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled: item.fixed });

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
      }}
      className={cn(
        "relative flex items-stretch gap-1",
        isDragging && "z-10 opacity-80 shadow-lg",
      )}
    >
      {item.fixed ? (
        <span aria-hidden className="w-7 shrink-0" />
      ) : (
        <button
          ref={setActivatorNodeRef}
          type="button"
          aria-label={handleLabel}
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 flex w-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-md outline-none focus-visible:ring-3 active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVerticalIcon className="size-4" />
        </button>
      )}
      <div className="min-w-0 flex-1">{item.node}</div>
    </li>
  );
}

// A list the admin reorders by dragging each item's handle, or with the
// keyboard: focus the handle, press space, move with the arrow keys and press
// space again. The new order is saved straight away.
export function SortableList({
  kind,
  items,
  layout = "list",
  className,
}: {
  kind: CurriculumKind;
  items: SortableItem[];
  layout?: "list" | "grid";
  className?: string;
}) {
  const t = useTranslations("Admin.sortable");
  const [order, setOrder] = useState(items.map(({ id }) => id));
  const [, startSaving] = useTransition();
  const id = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // Follow the server's order after a save or another change.
  const serverOrder = items.map(({ id }) => id).join();
  const [shownServerOrder, setShownServerOrder] = useState(serverOrder);
  if (serverOrder !== shownServerOrder) {
    setShownServerOrder(serverOrder);
    setOrder(items.map(({ id }) => id));
  }

  const byId = new Map(items.map((item) => [item.id, item]));
  const label = (itemId: string | number) =>
    byId.get(String(itemId))?.label ?? "";
  const position = (itemId: string | number) =>
    order.indexOf(String(itemId)) + 1;

  const announcements: Announcements = {
    onDragStart: ({ active }) =>
      t("pickedUp", { name: label(active.id), position: position(active.id) }),
    onDragOver: ({ active, over }) =>
      over
        ? t("movedTo", { name: label(active.id), position: position(over.id) })
        : undefined,
    onDragEnd: ({ active, over }) =>
      over
        ? t("dropped", { name: label(active.id), position: position(over.id) })
        : undefined,
    onDragCancel: ({ active }) => t("cancelled", { name: label(active.id) }),
  };

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = order.indexOf(String(active.id));
    const to = order.indexOf(String(over.id));
    if (byId.get(String(over.id))?.fixed) return;
    const previous = order;
    const next = arrayMove(order, from, to);
    setOrder(next);
    startSaving(async () => {
      const result = await reorderCurriculum(kind, next);
      if (result.error) {
        setOrder(previous);
        toast.error(t("failed"));
      }
    });
  }

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
      accessibility={{
        announcements,
        screenReaderInstructions: { draggable: t("instructions") },
      }}
    >
      <SortableContext
        items={order}
        strategy={
          layout === "grid" ? rectSortingStrategy : verticalListSortingStrategy
        }
      >
        <ul
          className={cn(
            layout === "grid"
              ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
              : "flex flex-col gap-2",
            className,
          )}
        >
          {order.map((itemId) => {
            const item = byId.get(itemId);
            return item ? (
              <SortableRow
                key={itemId}
                item={item}
                handleLabel={t("handle", { name: item.label })}
              />
            ) : null;
          })}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
