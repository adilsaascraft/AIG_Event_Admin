"use client";

import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { SheetClose } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, Plus, Check, X } from "lucide-react";
import { useState } from "react";

// ✅ Zod schema with unique benefits
const benefitSchema = z.object({
  name: z.string().min(1, "Benefit name is required"),
  value: z.enum(["Yes", "No"]),
});

const formSchema = z
  .object({
    category: z.string().min(1, "Category is required"),
    benefits: z.array(benefitSchema).min(1, "At least one benefit is required"),
  })
  .refine(
    (data) => {
      const names = data.benefits.map((b) => b.name.toLowerCase().trim());
      return new Set(names).size === names.length;
    },
    { message: "Benefit names must be unique", path: ["benefits"] }
  );

// TS Types
type CategoryFormValues = z.infer<typeof formSchema>;

interface AddCategoryFormProps {
  eventId: string; // ✅ required for API call
  onSuccess?: () => void;
}

export default function AddCategoryForm({ eventId, onSuccess }: AddCategoryFormProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      category: "",
      benefits: [{ name: "", value: "Yes" }],
    },
  });

  const { control, handleSubmit } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "benefits",
  });

  async function onSubmit(data: CategoryFormValues) {
  try {
    setLoading(true);

    const res = await fetch(`/api/myEvents/${eventId}/sponsorCategory`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryName: data.category,
        benefits: data.benefits,
      }),
    });

    // Parse safely
    let result: any = {};
    try {
      result = await res.json();
    } catch {
      result = {};
    }

    if (!res.ok) {
      throw new Error(result.error || `Request failed with status ${res.status}`);
    }

    // ✅ Success path
    toast.success("Category created successfully ✅");
    form.reset();
    onSuccess?.();
  } catch (err: any) {
    toast.error(err.message || "Something went wrong ❌");
  } finally {
    setLoading(false);
  }
}


  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="p-4 border-b">
        <h2 className="text-xl font-semibold">Add Sponsor Category</h2>
      </div>

      {/* Form */}
      <div className="p-4 flex-1 overflow-y-auto custom-scroll">
        <Form {...form}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6"
            id="department-form"
          >
            {/* Category Field */}
            <FormField
              control={control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Silver, Gold, Diamond, Bronze, Platinum"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Benefits Section */}
            <div>
              <FormLabel className="mb-2 block">Benefits</FormLabel>
              {fields.map((item, index) => (
                <div
                  key={item.id}
                  className="flex w-full gap-3 mb-3 items-end"
                >
                  {/* Benefit Input (80%) */}
                  <FormField
                    control={control}
                    name={`benefits.${index}.name` as const}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input placeholder="Enter benefit" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Dropdown (20%) */}
                  <div className="w-1/5 min-w-[100px]">
                    <Controller
                      control={control}
                      name={`benefits.${index}.value` as const}
                      render={({ field }) => (
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Yes">
                              <Check className="inline h-4 w-4 mr-2 text-green-500" />
                              Yes
                            </SelectItem>
                            <SelectItem value="No">
                              <X className="inline h-4 w-4 mr-2 text-red-500" />
                              No
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>

                  {/* Remove Button */}
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  )}
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ name: "", value: "Yes" })}
              >
                <Plus className="h-4 w-4 mr-1" /> Add More
              </Button>
            </div>
          </form>
        </Form>
      </div>

      {/* Footer buttons */}
      <div className="sticky bottom-0 left-0 right-0 bg-white border-t px-6 py-4 flex justify-between">
        <SheetClose asChild>
          <Button
            type="button"
            variant="outline"
            className="border border-gray-400"
          >
            Close
          </Button>
        </SheetClose>
        <Button
          type="submit"
          form="department-form"
          className="bg-sky-800 text-white hover:bg-sky-900"
          disabled={loading}
        >
          {loading ? "Creating..." : "Create"}
        </Button>
      </div>
    </div>
  );
}
