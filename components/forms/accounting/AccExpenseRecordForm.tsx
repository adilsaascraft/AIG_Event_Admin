"use client";
import { useParams } from "next/navigation";
import React, { useState } from "react";
import {
  RecordExpenseSchema,
  RecordExpenseValues,
} from "@/validations/accountingSchema";
import { z } from "zod";
import { FaUserPlus } from "react-icons/fa";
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
  SheetClose,
  toast,
} from "@/lib/imports";

import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { NewCustomDatePicker } from "@/components/NewCustomDatePicker";
import { DateTimePicker } from "@/components/DateTimePicker";

type AddRecordExpenseFormProps = {
  defaultValues?: Partial<RecordExpenseValues>;
  onSave: (entry: RecordExpenseValues & { _id: string }) => void;
};

export default function AddRecordExpenseForm({
  defaultValues,
  onSave,
}: AddRecordExpenseFormProps) {
  const { eventId } = useParams();
  const [loading, setLoading] = useState(false);

  const form = useForm<RecordExpenseValues>({
    resolver: zodResolver(RecordExpenseSchema),
    defaultValues: {
      companyName: "",
      contactPersonName: "",
      contactPersonMobile: "",
      contactPersonEmail: "",
      invoiceNumber: "",
      dateTime: defaultValues?.dateTime
        ? new Date(defaultValues.dateTime)
        : undefined,
      amount: undefined,
      ...defaultValues,
    },
  });

  async function onSubmit(data: z.infer<typeof RecordExpenseSchema>) {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      let res;

      if (defaultValues?._id) {
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/expenses/${defaultValues._id}`,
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
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/expenses`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(data),
          }
        );
      }

      const result = await res.json();

      if (!res.ok)
        throw new Error(result.message || "Failed to save expense");

      toast.success(
        defaultValues?._id
          ? "Expense updated successfully!"
          : "Expense recorded successfully!",
        {
          description: getIndianFormattedDate(),
        }
      );

      onSave?.(result.data);
      form.reset();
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
            id="record-expense-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pr-3 pl-3"
          >
            {/* Company Name */}
            <FormField
              control={form.control}
              name="companyName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Name *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Enter company name"
                      icon={<FaUserPlus />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Contact Person Name */}
            <FormField
              control={form.control}
              name="contactPersonName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Person Name *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Enter contact person name"
                      icon={<FaUserPlus />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Mobile */}
            <FormField
              control={form.control}
              name="contactPersonMobile"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Person Mobile Number*</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Enter mobile number"
                      icon={<FaUserPlus />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email */}
            <FormField
              control={form.control}
              name="contactPersonEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Person Email *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Enter email"
                      icon={<FaUserPlus />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Invoice */}
            <FormField
              control={form.control}
              name="invoiceNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Invoice Number *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Enter invoice number"
                      icon={<FaUserPlus />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Date Picker */}
            <FormField
              control={form.control}
              name="dateTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date & Time *</FormLabel>
                  <FormControl>
                    <DateTimePicker
                    disabled={false}
                      value={field.value}
                      onChange={field.onChange}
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
                  <FormLabel>Amount *</FormLabel>
                  <FormControl>
                    <input
                      placeholder="Enter amount"
                      type="number"
                      {...field}
                      onChange={(e) =>
                        field.onChange(e.target.valueAsNumber || 0)
                      }
                      className="w-full border rounded-md p-2"
                    />
                  </FormControl>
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
          form="record-expense-form"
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