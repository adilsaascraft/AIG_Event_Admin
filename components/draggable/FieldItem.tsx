"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import useFormStore from "@/stores/formStore";
import { Button } from "@/components/ui/button";
import { GripVertical, Edit3, Trash2 } from "lucide-react";
import clsx from "clsx";

// Spring animation settings (for reorder)
const SPRING = {
  type: "spring",
  stiffness: 500,
  damping: 30,
  easing: "ease-in-out",
  duration: 250,
};

export default function FieldItem({ field, isActive }: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    over,
  } = useSortable({
    id: field.id,
    transition: SPRING, // enable animated reorder
  });

  const selectedId = useFormStore((s) => s.selectedId);
  const selectField = useFormStore((s) => s.selectField);
  const removeField = useFormStore((s) => s.removeField);

  const isSelected = selectedId === field.id;
  const isOver = over?.id === field.id && !isDragging;

  // Movement style
  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || "200ms ease",
    touchAction: "none", // Important for mobile drag-anywhere
  };

  return (
    <div
      ref={setNodeRef}
      // Make entire item draggable (listeners moved here)
      {...attributes}
      {...listeners}
      style={style}
      onClick={() => selectField(field.id)}
      className={clsx(
        `
        group p-4 rounded-lg border bg-white shadow-sm
        transition-all cursor-grab active:cursor-grabbing 
        flex flex-col md:flex-row justify-between md:items-center gap-3
        select-none
        `,
        isSelected && "border-blue-500 bg-blue-50 shadow-md shadow-blue-100",
        isDragging && "!shadow-xl !scale-[1.02] border-blue-400 shadow-blue-300",
        isOver && "!border-blue-400 bg-blue-50/40 shadow-blue-200 shadow-md"
      )}
    >
      {/* LEFT BLUE BAR */}
      <div
        className={clsx(
          "w-1 rounded-l-lg transition-all",
          isSelected ? "bg-blue-500" : "bg-transparent"
        )}
      />

      {/* CONTENT */}
      <div className="flex-1 flex items-start md:items-center gap-3">
        {/* Grip icon is now visual ONLY (drag happens anywhere) */}
        <div className="text-slate-400 pointer-events-none">
          <GripVertical className="h-5 w-5" />
        </div>

        <div>
          <div className="font-medium text-slate-800">
            {field.label || field.type}
          </div>
          <div className="text-xs text-slate-500">
            {field.placeholder ||
              (field.options ? `${field.options.length} options` : "")}
          </div>
        </div>
      </div>

      {/* BUTTONS */}
      <div
        className="
          flex gap-2 mt-3 md:mt-0 
          w-full md:w-auto 
          justify-center md:justify-end
        "
      >
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            selectField(field.id);
          }}
          className="flex items-center gap-1"
        >
          <Edit3 className="w-4 h-4" />
          Edit
        </Button>

        <Button
          size="sm"
          variant="destructive"
          onClick={(e) => {
            e.stopPropagation();
            removeField(field.id);
          }}
          className="flex items-center gap-1 bg-red-600 hover:bg-red-700"
        >
          <Trash2 className="w-4 h-4" />
          Delete
        </Button>
      </div>
    </div>
  );
}
