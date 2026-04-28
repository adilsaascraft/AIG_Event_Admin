"use client";

export default function FieldItemGhost({ field }: any) {
  if (!field) return null;

  return (
    <div
      className="
        p-4 rounded-lg border border-blue-400
        bg-white shadow-xl shadow-blue-200
        opacity-90 scale-[1.03]
        transition-transform
      "
    >
      <div className="font-medium">{field.label || field.type}</div>
      <div className="text-xs text-slate-500">
        Dragging...
      </div>
    </div>
  );
}
