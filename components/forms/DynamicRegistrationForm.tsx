"use client";

import DynamicFieldRenderer from "./DynamicFieldRenderer";
import { UseFormReturn } from "react-hook-form";
import { DynamicField } from "@/types/dynamic-form";

interface Props {
  form: UseFormReturn<any>;
  fields: DynamicField[];
}

export default function DynamicRegistrationForm({ form, fields }: Props) {
  if (!fields?.length) return null;

  return (
    <div className="space-y-6 pt-6">
      <h3 className="text-lg font-semibold">Additional Information</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fields.map((field) => (
          <DynamicFieldRenderer
            key={field.id}
            fieldConfig={field}
            form={form}
          />
        ))}
      </div>
    </div>
  );
}
