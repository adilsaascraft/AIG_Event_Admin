"use client";

import useFormStore from "@/stores/formStore";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function TitleEditor() {
  const formTitle = useFormStore((s) => s.formTitle);
  const setFormTitle = useFormStore((s) => s.setFormTitle);

  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="mb-6">
      {/* Display Mode */}
      {!isEditing && (
        <h1
          onClick={() => setIsEditing(true)}
          className="
            text-2xl font-semibold text-slate-800 
            cursor-text 
            transition
            hover:text-blue-600 text-center
          "
        >
          {formTitle || "Untitled Form"}
        </h1>
      )}

      {/* Edit Mode */}
      {isEditing && (
        <Input
          autoFocus
          defaultValue={formTitle}
          onChange={(e) => setFormTitle(e.target.value)}
          onBlur={() => setIsEditing(false)}
          className="
            text-xl font-semibold 
            border-0 border-b-2 border-slate-300 
            rounded-none px-0
            focus-visible:ring-0 
            focus:border-blue-500 
            transition-all
          "
          placeholder="Enter form title..."
        />
      )}
    </div>
  );
}
