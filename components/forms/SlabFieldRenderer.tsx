"use client";

import { UseFormReturn } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SlabAdditionalField } from "@/types/slab";

interface Props {
  field: SlabAdditionalField;
  form: UseFormReturn<any>;
}

export default function SlabFieldRenderer({ field, form }: Props) {
  const name = `slab.fields.${field.id}`;

  switch (field.type) {
    case "textbox":
      return (
        <FormField
          control={form.control}
          name={name}
          render={({ field: rhf }) => (
            <FormItem>
              <FormLabel>{field.label}</FormLabel>
              <FormControl>
                <Input {...rhf} placeholder="Enter input" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      );

    case "upload":
      return (
        <FormField
          control={form.control}
          name={name}
          render={({ field: rhf }) => (
            <FormItem>
              <FormLabel>{field.label}</FormLabel>
              <FormControl>
                {/* ✅ FIX: no {...rhf} for file */}
                <Input
                  type="file"
                  accept={field.extension ? `.${field.extension}` : undefined}
                  onChange={(e) =>
                    rhf.onChange(e.target.files?.[0] || null)
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      );

    case "radio":
      return (
        <FormField
          control={form.control}
          name={name}
          render={({ field: rhf }) => (
            <FormItem>
              <FormLabel>{field.label}</FormLabel>
              <FormControl>
                <RadioGroup
                  value={rhf.value}
                  onValueChange={rhf.onChange}
                >
                  {field.options?.map((opt) => (
                    <div key={opt.id} className="flex gap-2 items-center">
                      <RadioGroupItem value={opt.label} />
                      <span>{opt.label}</span>
                    </div>
                  ))}
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      );

    case "checkbox":
      return (
        <FormField
          control={form.control}
          name={name}
          render={({ field: rhf }) => (
            <FormItem>
              <FormLabel>{field.label}</FormLabel>
              <FormControl>
                <div className="space-y-2">
                  {field.options?.map((opt) => {
                    const currentValue = Array.isArray(rhf.value)
                      ? rhf.value
                      : [];

                    return (
                      <label key={opt.id} className="flex gap-2 items-center">
                        <Checkbox
                          checked={currentValue.includes(opt.label)}
                          onCheckedChange={(checked) => {
                            const updated = checked
                              ? [...currentValue, opt.label]
                              : currentValue.filter(
                                  (v: string) => v !== opt.label
                                );

                            rhf.onChange(updated);
                          }}
                        />
                        {opt.label}
                      </label>
                    );
                  })}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      );

    case "date":
      return (
        <FormField
          control={form.control}
          name={name}
          render={({ field: rhf }) => (
            <FormItem>
              <FormLabel>{field.label}</FormLabel>
              <FormControl>
                <Input type="date" {...rhf} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      );

    default:
      return null;
  }
}