"use client";

import React, { useState, useEffect } from "react";
import { useFormDraftStore } from "@/stores/useFormDraftStore";
import {
  ExpenseCategorySchema,
  ExpenseCategoryValues,
} from "@/validations/accountingSchema";
import { z } from "zod";
import { FaLayerGroup } from "react-icons/fa";
import InputWithIcon from "@/components/InputWithIcon";

import {
  zodResolver,
  useForm,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/lib/imports";

import {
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

type AddExpenseCategoryFormProps = {
  defaultValues?: Partial<ExpenseCategoryValues>;
  onSave: (entry: ExpenseCategoryValues & { _id: string }) => void;
};

export default function AddExpenseHeadForm({
  defaultValues,
  onSave,
}: AddExpenseCategoryFormProps) {
  const [loading, setLoading] = useState(false);

  const DRAFT_KEY = "add-expense-category-form";
  const { drafts, setDraft, clearDraft } = useFormDraftStore();
  const draft = drafts[DRAFT_KEY];

  const form = useForm<ExpenseCategoryValues>({
    resolver: zodResolver(ExpenseCategorySchema),
    defaultValues:
      defaultValues ||
      draft || {
        expenseCategoryName: "",
        status: "Active",
      },
  });

  // draft persist
  useEffect(() => {
    if (defaultValues?._id) return;

    const subscription = form.watch((values) => {
      setDraft(DRAFT_KEY, values);
    });

    return () => subscription.unsubscribe();
  }, [form.watch, defaultValues?._id]);

  useEffect(() => {
    if (defaultValues) {
      form.reset(defaultValues);
    } else {
      form.reset({ ...form.getValues(), status: "Active" });
    }
  }, [defaultValues, form]);

  async function onSubmit(data: z.infer<typeof ExpenseCategorySchema>) {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      let res;

      if (defaultValues?._id) {
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/expense-categories/${defaultValues._id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(data),
          }
        );
      } else {
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/expense-categories`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ ...data, status: "Active" }),
          }
        );
      }

      const result = await res.json();
      if (!res.ok)
        throw new Error(result.message || "Failed to save expense category");

      toast.success(
        defaultValues?._id
          ? "Expense category updated successfully!"
          : "Expense category created successfully!",
        {
          description: getIndianFormattedDate(),
        }
      );

      onSave?.(result.data);
      form.reset();
      clearDraft(DRAFT_KEY);
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scroll">
        <Form {...form}>
          <form
            id="expense-category-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pr-3 pl-3"
          >
            {/* Expense Category Name */}
            <FormField
              control={form.control}
              name="expenseCategoryName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Expense Category Name *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Type expense category name"
                      icon={<FaLayerGroup />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Status */}
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Status</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <SelectTrigger className="w-full p-3">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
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

      {/* Footer */}
      <div className="sticky bottom-0 left-0 right-0 border-t px-6 py-4 flex justify-between">
        <SheetClose asChild>
          <Button
            type="button"
            variant="outline"
            className="border border-gray-400"
            disabled={loading}
          >
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="expense-category-form"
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