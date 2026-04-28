"use client";

import { JSX, useState } from "react";
import TitleEditor from "@/components/draggable/TitleEditor";

import {
  DndContext,
  closestCenter,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  MouseSensor,
  useSensor,
  useSensors,
  MeasuringStrategy,
} from "@dnd-kit/core";

import {
  arrayMove,
  SortableContext,
  rectSortingStrategy,
} from "@dnd-kit/sortable";

import useFormStore from "@/stores/formStore";
import FieldItem from "./FieldItem";
import FieldItemGhost from "./FieldItemGhost";

import { Button } from "@/components/ui/button";
import {
  TextCursor,
  TypeIcon,
  List,
  ListChecks,
  Radio,
  Calendar,
} from "lucide-react";

export default function Canvas() {
  const fields = useFormStore((s) => s.fields);
  const addField = useFormStore((s) => s.addField);
  const setFields = useFormStore((s) => s.setFields);
  const lastAddedType = useFormStore((s) => s.lastAddedType);
  const setLastAddedType = useFormStore((s) => s.setLastAddedType);

  const [activeId, setActiveId] = useState<string | null>(null);

  // ---------------------------------------------------------
  // DRAG SENSORS — Press & Hold Enabled (TouchSensor)
  // ---------------------------------------------------------
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 2 },
    }),

    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 180,      // Press & hold required
        tolerance: 5,
      },
    }),

    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  // ---------------------------------------------------------
  // AUTO-SCROLL (built in @dnd-kit)
  // ---------------------------------------------------------
  const autoScrollOptions = {
    threshold: { x: 80, y: 80 },
    acceleration: 25,
  };

  function handleDragStart(event: any) {
    setActiveId(event.active.id);
  }

  function handleDragEnd(event: any) {
    const { active, over } = event;
    if (!over) {
      setActiveId(null);
      return;
    }

    if (active.id !== over.id) {
      const oldIndex = fields.findIndex((f) => f.id === active.id);
      const newIndex = fields.findIndex((f) => f.id === over.id);

      setFields(arrayMove(fields, oldIndex, newIndex));
    }
    setActiveId(null);
  }

  return (
    <div className="w-full">
      <TitleEditor />

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        autoScroll={autoScrollOptions}
        measuring={{
          droppable: {
            strategy: MeasuringStrategy.Always,
          },
        }}
      >
        {/* ---- TOP MENU ---- */}
        <div className="mb-4 flex flex-wrap gap-2">
          <MenuButton
            type="input"
            icon={<TextCursor className="w-4 h-4" />}
            label="Input"
            lastAddedType={lastAddedType}
            setLastAddedType={setLastAddedType}
            addField={addField}
          />

          <MenuButton
            type="textarea"
            icon={<TypeIcon className="w-4 h-4" />}
            label="Textarea"
            lastAddedType={lastAddedType}
            setLastAddedType={setLastAddedType}
            addField={addField}
          />

          <MenuButton
            type="select"
            icon={<List className="w-4 h-4" />}
            label="Dropdown"
            lastAddedType={lastAddedType}
            setLastAddedType={setLastAddedType}
            addField={addField}
          />

          <MenuButton
            type="checkbox"
            icon={<ListChecks className="w-4 h-4" />}
            label="Checkbox"
            lastAddedType={lastAddedType}
            setLastAddedType={setLastAddedType}
            addField={addField}
          />

          <MenuButton
            type="radio"
            icon={<Radio className="w-4 h-4" />}
            label="Radio"
            lastAddedType={lastAddedType}
            setLastAddedType={setLastAddedType}
            addField={addField}
          />

          <MenuButton
            type="date"
            icon={<Calendar className="w-4 h-4" />}
            label="Date Picker"
            lastAddedType={lastAddedType}
            setLastAddedType={setLastAddedType}
            addField={addField}
          />
        </div>

        {/* ---- FIELD LIST ---- */}
        <div
          className="
            min-h-[60vh]
            p-6 rounded-xl 
            border border-slate-300 
            bg-gradient-to-br from-white to-slate-50 
            shadow-inner
          "
        >
          {fields.length === 0 ? (
            <div className="text-center text-slate-400">
              Click any component above to add
            </div>
          ) : (
            <SortableContext
              items={fields.map((f) => f.id)}
              strategy={rectSortingStrategy}
            >
              <div className="space-y-3">
                {fields.map((field) => (
                  <FieldItem
                    key={field.id}
                    field={field}
                    isActive={activeId === field.id}
                  />
                ))}
              </div>
            </SortableContext>
          )}
        </div>

        {/* ---- DRAG OVERLAY (Ghost Element) ---- */}
        <DragOverlay>
          {activeId ? (
            <FieldItemGhost
              field={fields.find((f) => f.id === activeId)}
            />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

// Reusable menu buttons
type MenuButtonProps = {
  type: string;
  icon: JSX.Element;
  label: string;
  lastAddedType: string | null;
  setLastAddedType: (type: string) => void;
  addField: (type: string) => void;
};

function MenuButton({ type, icon, label, lastAddedType, setLastAddedType, addField }: MenuButtonProps) {
  return (
    <Button
      variant="outline"
      onClick={() => {
        addField(type);
        setLastAddedType(type);
      }}
      className={`flex items-center gap-2 cursor-pointer transition
        ${
          lastAddedType === type
            ? "border-blue-500 bg-blue-50 shadow-blue-100 shadow-sm"
            : ""
        }
      `}
    >
      {icon}
      {label}
    </Button>
  );
}
