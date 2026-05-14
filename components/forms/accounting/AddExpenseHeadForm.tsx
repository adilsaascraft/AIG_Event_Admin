"use client";

import React, { useState, useEffect } from "react";
import useSWR from "swr";
import { useFormDraftStore } from "@/stores/useFormDraftStore";
import {
  ExpenseHeadSchema,
  ExpenseHeadValues,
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

import { fetcher } from "@/lib/fetcher";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

type AddExpenseHeadFormProps = {
  defaultValues?: Partial<ExpenseHeadValues>;
  onSave: (entry: ExpenseHeadValues & { _id: string }) => void;
};

export default function AddExpenseHeadForm({
  defaultValues,
  onSave,
}: AddExpenseHeadFormProps) {
  const [loading, setLoading] = useState(false);

  const DRAFT_KEY = "add-expense-head-form";
  const { drafts, setDraft, clearDraft } = useFormDraftStore();
  const draft = drafts[DRAFT_KEY];

  // ✅ Fetch Expense Categories
  const { data: categoryData } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/expense-categories/active`,
    fetcher
  );

  const categories = categoryData?.data || [];

  const form = useForm<ExpenseHeadValues>({
    resolver: zodResolver(ExpenseHeadSchema),
    defaultValues:
      defaultValues ||
      draft || {
        expenseCategoryId: "",
        name: "",
        amount: 0,
        gstTax: 0,
        unit: 1,
        unitType: "",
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

  async function onSubmit(data: z.infer<typeof ExpenseHeadSchema>) {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      let res;

      if (defaultValues?._id) {
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/expense-heads/${defaultValues._id}`,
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
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/expense-heads`,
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
        throw new Error(result.message || "Failed to save expense head");

      toast.success(
        defaultValues?._id
          ? "Expense head updated successfully!"
          : "Expense head created successfully!",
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
      <div className="flex-1 overflow-y-auto custom-scroll mb-24">
        <Form {...form}>
          <form
            id="expense-head-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pr-3 pl-3"
          >
            {/* Category Dropdown */}
            <FormField
              control={form.control}
              name="expenseCategoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Expense Category *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <SelectTrigger className="w-full p-3">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>

                    <SelectContent>
                      {categories.map((cat: any) => (
                        <SelectItem key={cat._id} value={cat._id}>
                          {cat.expenseCategoryName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Expense Head Name *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Enter expense head name"
                      icon={<FaLayerGroup />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Amount */}
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount Per Unit (Without GST) </FormLabel>
                  <FormControl>
                    <input
                      placeholder="Enter an amount for per unit"
                      type="number"
                      {...field}
                      onChange={(e) =>
                        field.onChange(e.target.valueAsNumber)
                      }
                      className="w-full border rounded-md p-2"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Unit */}
            <FormField
              control={form.control}
              name="unit"
              render={() => (
                <FormItem>
                  <FormLabel>Unit Quantity (Fixed: 1)</FormLabel>
                  <FormControl>
                    <input
                      value={1}
                      disabled
                      className="w-full border rounded-md p-2 bg-gray-100"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Unit Type */}
            <FormField
              control={form.control}
              name="unitType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Unit Type *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Enter unit (e.g. Piece, Day, Sq. Feet, Hour, etc)"
                      icon={<FaLayerGroup />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* GST Amount */}
            <FormField
              control={form.control}
              name="gstTax"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>GST Percentage (%) </FormLabel>
                  <FormControl>
                    <input
                      placeholder="Enter gst percentage e.g. 0, 5, 12, 18, 28, 40 ...."
                      type="number"
                      {...field}
                      onChange={(e) =>
                        field.onChange(e.target.valueAsNumber)
                      }
                      className="w-full border rounded-md p-2"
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
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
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
      <div className="sticky bottom-0 border-t px-6 py-4 flex justify-between">
        <SheetClose asChild>
          <Button variant="outline" disabled={loading}>
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="expense-head-form"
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