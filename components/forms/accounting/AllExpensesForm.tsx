"use client";

import React, { useState, useMemo, useEffect } from "react";
import useSWR from "swr";
import { useParams } from "next/navigation";
import {
  AllExpensesSchema,
  AllExpensesValues,
} from "@/validations/accountingSchema";
import { z } from "zod";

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
} from "@/lib/imports";

import { fetcher } from "@/lib/fetcher";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { DateTimePicker } from "@/components/DateTimePicker";
import { Textarea } from "@/components/ui/textarea";

type AddExpenseFormProps = {
  defaultValues?: Partial<
    z.infer<typeof AllExpensesSchema> & {
      _id: string;

      expenseHeadId?: string;

      // ✅ add this
      expenseHeadName?: string;
    }
  >;

  onSave: (
    entry: z.infer<typeof AllExpensesSchema> & {
      _id: string;
    }
  ) => void;
};

export default function AllExpensesForm({
  defaultValues,
  onSave,
}: AddExpenseFormProps) {
  const { eventId } = useParams();

  const [loading, setLoading] = useState(false);

  const { data } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/expense-heads/active`,
    fetcher
  );

  const expenseHeads = data?.data || [];

  const categories = useMemo(() => {
    const map = new Map();

    expenseHeads.forEach((item: any) => {
      const cat = item.expenseCategoryId;

      if (cat && !map.has(cat._id)) {
        map.set(cat._id, cat.expenseCategoryName);
      }
    });

    return Array.from(map.entries()).map(([id, name]) => ({
      _id: id as string,
      name,
    }));
  }, [expenseHeads]);

  const matchedExpenseHeadId =
  expenseHeads.find(
    (h: any) =>
      h.name === defaultValues?.expenseHeadName &&
      h.expenseCategoryId?._id ===
        defaultValues?.expenseCategoryId
  )?._id || "";

  const form = useForm<AllExpensesValues>({
    resolver: zodResolver(AllExpensesSchema),

    defaultValues: {
      expenseHeadId: matchedExpenseHeadId,

      expenseCategoryId: defaultValues?.expenseCategoryId || "",

      name: defaultValues?.name || "",

      description: defaultValues?.description || "",

      baseAmount: defaultValues?.baseAmount || 0,

      unit: defaultValues?.unit || 1,

      unitType: defaultValues?.unitType || "",

      gstTax: defaultValues?.gstTax || 0,

      date: defaultValues?.date
        ? new Date(defaultValues.date)
        : undefined,
    },
  });

  const selectedCategory = form.watch("expenseCategoryId");

  const selectedHead = form.watch("expenseHeadId");

  useEffect(() => {
    if (defaultValues?._id) return;

    form.reset({
      expenseHeadId: "",

      expenseCategoryId: selectedCategory,

      name: "",

      description: "",

      baseAmount: 0,

      unit: 1,

      unitType: "",

      gstTax: 0,
    });
  }, [selectedCategory, defaultValues?._id, form]);

  const filteredHeads = useMemo(() => {
    return expenseHeads.filter(
      (h: any) => h.expenseCategoryId?._id === selectedCategory
    );
  }, [selectedCategory, expenseHeads]);

  const handleHeadSelect = (headId: string) => {
    const selected = expenseHeads.find(
      (h: any) => h._id === headId
    );

    if (!selected) return;

    // ✅ important for dropdown label
    form.setValue("expenseHeadId", selected._id);

    // ✅ autofill
    form.setValue("name", selected.name);

    form.setValue("baseAmount", selected.amount);

    form.setValue("unit", selected.unit || 1);

    form.setValue("unitType", selected.unitType || "");

    form.setValue("gstTax", selected.gstTax || 0);
  };

  const baseAmount = form.watch("baseAmount") || 0;

  const unit = form.watch("unit") || 0;

  const gstTax = form.watch("gstTax") || 0;

  const totalAmount = baseAmount * unit;

  const gstAmount = (totalAmount * gstTax) / 100;

  const grandTotal = totalAmount + gstAmount;

  async function onSubmit(data: z.infer<typeof AllExpensesSchema>) {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const isEdit = !!defaultValues?._id;

      const url = isEdit
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/all-expenses/${defaultValues._id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/all-expenses`;

      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,

        headers: {
          "Content-Type": "application/json",

          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message);
      }

      toast.success(
        isEdit
          ? "Expense updated successfully!"
          : "Expense added successfully!",
        {
          description: getIndianFormattedDate(),
        }
      );

      onSave?.(result.data);

      if (!isEdit) {
        form.reset({
          expenseHeadId: "",

          expenseCategoryId: "",

          name: "",

          description: "",

          baseAmount: 0,

          unit: 1,

          unitType: "",

          gstTax: 0,

          date: undefined,
        });
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scroll mb-24">
        <Form {...form}>
          <form
            id="all-expense-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 px-3"
          >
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
                      {categories.map((cat) => (
                        <SelectItem key={cat._id} value={cat._id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormItem>
              <FormLabel>Expense Head *</FormLabel>

              <Select
                value={selectedHead}
                onValueChange={handleHeadSelect}
              >
                <SelectTrigger className="w-full p-3">
                  <SelectValue placeholder="Select expense head" />
                </SelectTrigger>

                <SelectContent>
                  {filteredHeads.map((h: any) => (
                    <SelectItem key={h._id} value={h._id}>
                      {h.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>

            <FormField
              control={form.control}
              name="baseAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount Per Unit *</FormLabel>

                  <FormControl>
                    <input
                      placeholder="Enter amount for per unit"
                      type="number"
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(Number(e.target.value))
                      }
                      className="w-full border p-2 rounded"
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="unit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Unit *</FormLabel>

                  <FormControl>
                    <input
                      placeholder="Enter total unit..."
                      type="number"
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(Number(e.target.value))
                      }
                      className="w-full border p-2 rounded"
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="unitType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Unit Type *</FormLabel>

                  <FormControl>
                    <input
                      placeholder="Enter unit type e.g, qty , piece, day etc"
                      {...field}
                      className="w-full border p-2 rounded"
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gstTax"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>GST Percentage (%)</FormLabel>

                  <FormControl>
                    <input
                      placeholder="Enter gst percentage % amount"
                      type="number"
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(Number(e.target.value))
                      }
                      className="w-full border p-2 rounded"
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date *</FormLabel>

                  <FormControl>
                    <DateTimePicker
                      disabled={false}
                      value={field.value}
                      onChange={field.onChange}
                      mode="date"
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Short Description *</FormLabel>

                  <FormControl>
                    <Textarea
                      placeholder="Write something..."
                      className="min-h-[120px] resize-none"
                      {...field}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="bg-gray-50 p-3 rounded text-sm">
              <p>Amount: ₹ {totalAmount}</p>

              <p>GST: ₹ {gstAmount}</p>

              <p className="font-bold">Total: ₹ {grandTotal}</p>
            </div>
          </form>
        </Form>
      </div>

      <div className="sticky bottom-0 border-t px-6 py-4 flex justify-between bg-white">
        <SheetClose asChild>
          <Button variant="outline">Close</Button>
        </SheetClose>

        <Button
          type="submit"
          form="all-expense-form"
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          {loading
            ? defaultValues?._id
              ? "Updating..."
              : "Creating..."
            : defaultValues?._id
              ? "Update Expense"
              : "Create Expense"}
        </Button>
      </div>
    </div>
  );
}