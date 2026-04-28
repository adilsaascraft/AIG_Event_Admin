"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { FaUserPlus } from "react-icons/fa";

import {
  AbstractCategorySchema,
  AbstractCategoryValues,
} from "@/validations/abstractSchema";

import InputWithIcon from "@/components/InputWithIcon";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SheetClose,
  toast,
  status,
} from "@/lib/imports";

import { getIndianFormattedDate } from "@/lib/formatIndianDate";

type AddAbstractCategoryFormProps = {
  eventId: string;
  defaultValues?: Partial<AbstractCategoryValues & { _id: string }>;
  onSave: (entry: any) => void;
};

export default function AddAbstractCategoryForm({
  eventId,
  defaultValues,
  onSave,
}: AddAbstractCategoryFormProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm<AbstractCategoryValues>({
    resolver: zodResolver(AbstractCategorySchema),
    defaultValues: {
      eventId,
      categoryLabel: "",
      categoryOptions: [{ value: "" }],
      status: "Active",
      ...defaultValues,
    },
  });

  const { control } = form;

  /* ✅ useFieldArray WORKS because categoryOptions is object[] */
  const { fields, append, remove } = useFieldArray({
    control,
    name: "categoryOptions",
  });

  /* ================= RESET ON EDIT ================= */
  useEffect(() => {
    if (defaultValues) {
      form.reset({
        ...defaultValues,
        categoryOptions:
          defaultValues.categoryOptions?.length
            ? defaultValues.categoryOptions
            : [{ value: "" }],
      });
    }
  }, [defaultValues, form]);

  /* ================= SUBMIT ================= */
  async function onSubmit(values: z.infer<typeof AbstractCategorySchema>) {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized! Token not found.");

      // 🔥 Flatten options before sending to backend
      const payload = {
        ...values,
        categoryOptions: values.categoryOptions.map((o) => o.value),
      };

      let url = "";
      let method = "";

      if (defaultValues?._id) {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/abstract-categories/${defaultValues._id}`;
        method = "PUT";
      } else {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/abstract-categories`;
        method = "POST";
      }

      const res = await fetch(url, {
        
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
        
      });
      console.log(res)

      const result = await res.json();
      if (!res.ok)
        throw new Error(result.message || "Failed to save abstract category");

      toast.success(
        defaultValues?._id
          ? "Abstract category updated successfully!"
          : "Abstract category created successfully!",
        { description: getIndianFormattedDate() }
      );

      onSave(result.data);

      form.reset({
        eventId,
        categoryLabel: "",
        categoryOptions: [{ value: "" }],
        status: "Active",
      });
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col min-h-full">
      <div className="flex-1 overflow-y-auto custom-scroll mb-24">
        <Form {...form}>
          <form
            id="abstract-category-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 px-3"
          >
            {/* CATEGORY LABEL */}
            <FormField
              control={control}
              name="categoryLabel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category Label *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Label shown to users"
                      icon={<FaUserPlus />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* CATEGORY OPTIONS */}
            <div className="space-y-2">
              <FormLabel>Category Options *</FormLabel>

              {fields.map((item, index) => (
                <FormField
                  key={item.id}
                  control={control}
                  name={`categoryOptions.${index}.value`}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="flex items-center gap-2">
                          <InputWithIcon
                            {...field}
                            placeholder={`Option ${index + 1}`}
                            icon={<FaUserPlus />}
                          />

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
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ value: "" })}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Option
              </Button>
            </div>

            {/* STATUS */}
            <FormField
              control={control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {status.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </div>

      {/* FOOTER */}
      <div className="sticky bottom-0 border-t px-6 py-4 flex justify-between">
        <SheetClose asChild>
          <Button type="button" variant="outline" disabled={loading}>
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="abstract-category-form"
          disabled={loading}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          {loading
            ? defaultValues?._id
              ? "Updating..."
              : "Creating..."
            : defaultValues?._id
            ? "Update"
            : "Create"}
        </Button>
      </div>
    </div>
  );
}
