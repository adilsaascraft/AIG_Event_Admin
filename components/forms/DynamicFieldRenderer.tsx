"use client";

import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { UseFormReturn } from "react-hook-form";
import { DynamicField } from "@/types/dynamic-form";

interface Props {
  fieldConfig: DynamicField;
  form: UseFormReturn<any>;
}

export default function DynamicFieldRenderer({ fieldConfig, form }: Props) {
  const name = `dynamic.${fieldConfig.id}`;

  switch (fieldConfig.type) {
    case "input": {
  // FILE INPUT
  if (fieldConfig.inputTypes === "file") {
    return (
      <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              {fieldConfig.label}
              {fieldConfig.required && " *"}
            </FormLabel>

            <FormControl>
              <Input
                type="file"
                accept={
                  fieldConfig.fileUploadTypes
                    ? `.${fieldConfig.fileUploadTypes}`
                    : undefined
                }
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  field.onChange(file);
                }}
              />
            </FormControl>

            <FormMessage />
          </FormItem>
        )}
      />
    );
  }

  // NORMAL INPUT
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            {fieldConfig.label}
            {fieldConfig.required && " *"}
          </FormLabel>
          <FormControl>
            <Input
              {...field}
              type={fieldConfig.inputTypes || "text"}
              placeholder={fieldConfig.placeholder}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}


    case "textarea":
      return (
        <FormField
          control={form.control}
          name={name}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{fieldConfig.label}
                {fieldConfig.required && " *"}
              </FormLabel>
              <FormControl>
                <Textarea {...field} placeholder={fieldConfig.placeholder} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      );

    case "select":
      return (
        <FormField
          control={form.control}
          name={name}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{fieldConfig.label}
                {fieldConfig.required && " *"}
              </FormLabel>
              <FormControl>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full p-3">
                    <SelectValue placeholder={fieldConfig.placeholder} />
                  </SelectTrigger>
                  <SelectContent>
                    {fieldConfig.options?.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
          render={({ field }) => (
            <FormItem>
              <FormLabel>{fieldConfig.label}
                {fieldConfig.required && " *"}
              </FormLabel>
              <FormControl>
                <RadioGroup value={field.value} onValueChange={field.onChange}>
                  {fieldConfig.options?.map((opt) => (
                    <div key={opt} className="flex items-center gap-2">
                      <RadioGroupItem value={opt} />
                      <span>{opt}</span>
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
          render={({ field }) => (
            <FormItem>
              <FormLabel>{fieldConfig.label}
                {fieldConfig.required && " *"}
              </FormLabel>
              <FormControl>
                <div className="space-y-2">
                  {fieldConfig.options?.map((opt) => (
                    <label key={opt} className="flex gap-2 items-center">
                      <Checkbox
                        checked={field.value?.includes(opt)}
                        onCheckedChange={(checked) => {
                          const prev = field.value || [];
                          field.onChange(
                            checked
                              ? [...prev, opt]
                              : prev.filter((v: string) => v !== opt)
                          );
                        }}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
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
          render={({ field }) => (
            <FormItem>
              <FormLabel>{fieldConfig.label}
                {fieldConfig.required && " *"}
              </FormLabel>
              <FormControl>
                <Input type="date" {...field} />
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
