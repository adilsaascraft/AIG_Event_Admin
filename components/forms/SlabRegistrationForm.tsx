"use client";

import { UseFormReturn } from "react-hook-form";
import { SlabOption } from "@/types/slab";
import { useEffect } from "react";
import SlabSelector from "./SlabSelector";
import SlabFieldRenderer from "./SlabFieldRenderer";

interface Props {
  slabs: SlabOption[];
  form: UseFormReturn<any>;
}

export default function SlabRegistrationForm({ slabs, form }: Props) {
  const selectedSlabId = form.watch("slab.slabId");

  const selectedSlab = slabs.find((s) => s._id === selectedSlabId);

  // ✅ FIX: reset dynamic fields when slab changes
  useEffect(() => {
    form.setValue("slab.fields", {});
  }, [selectedSlabId, form]);

  return (
    <div className="space-y-6 pt-8">
      <h3 className="text-lg font-semibold">Registration Category</h3>

      <SlabSelector slabs={slabs} form={form} />

      {selectedSlab?.needAdditionalInfo && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          {selectedSlab.additionalFields.map((field) => (
            <SlabFieldRenderer
              key={field.id}
              field={field}
              form={form}
            />
          ))}
        </div>
      )}
    </div>
  );
}