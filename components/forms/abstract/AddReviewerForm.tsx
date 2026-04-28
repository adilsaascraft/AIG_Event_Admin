"use client";

import React, { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FaUser, FaEnvelope } from "react-icons/fa";

import {
  ReviewerSchema,
  ReviewerValues,
} from "@/validations/abstractSchema";

import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  Select,
  SelectTrigger,
  SelectValue,
  SelectItem,
  SelectContent,
  Button,
  SheetClose,
  toast,
} from "@/lib/imports";

import InputWithIcon from "@/components/InputWithIcon";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

/* =====================================================
   TYPES
===================================================== */

type AbstractCategory = {
  _id: string;
  categoryLabel: string;
  categoryOptions: string[];
};

/* =====================================================
   PROPS
===================================================== */

type Props = {
  eventId: string;
  defaultValues?: any;
  onSave: (entry: any) => void;
};

/* =====================================================
   COMPONENT
===================================================== */

export default function AddReviewerForm({
  eventId,
  defaultValues,
  onSave,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<AbstractCategory[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  /* =====================================================
     MAP DEFAULT VALUES (EDIT MODE SAFE)
  ===================================================== */
 const mappedDefaults: ReviewerValues = useMemo(() => {
  // 🔥 Convert categories[] → abstractCategorySelections{}
  const abstractCategorySelections =
    defaultValues?.categories?.reduce(
      (acc: Record<string, string>, curr: any) => {
        if (curr.categoryId?._id && curr.selectedOption) {
          acc[curr.categoryId._id] = curr.selectedOption;
        }
        return acc;
      },
      {}
    ) ?? {};

  return {
    eventId,
    reviewerName: defaultValues?.reviewerName ?? "",
    email: defaultValues?.email ?? "",
    status:
      defaultValues?.status === "Active" ||
      defaultValues?.status === "Inactive"
        ? defaultValues.status
        : "Active",

    // ✅ THIS is the key fix
    abstractCategorySelections,

    _id: defaultValues?._id,
  };
}, [defaultValues, eventId]);


  const form = useForm<ReviewerValues>({
    resolver: zodResolver(ReviewerSchema),
    defaultValues: mappedDefaults,
  });

  useEffect(() => {
    if (defaultValues) {
      form.reset(mappedDefaults);
    }
  }, [defaultValues, mappedDefaults, form]);

  /* =====================================================
     FETCH ABSTRACT CATEGORIES
  ===================================================== */
  useEffect(() => {
    async function fetchCategories() {
      try {
        setLoadingCategories(true);
        const token = localStorage.getItem("token");

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/abstract-categories/active`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const json = await res.json();
        if (!res.ok) throw new Error(json.message);

        setCategories(json.data ?? []);
      } catch (err: any) {
        toast.error("Failed to load abstract categories");
      } finally {
        setLoadingCategories(false);
      }
    }

    fetchCategories();
  }, [eventId]);

  /* =====================================================
     SUBMIT HANDLER
  ===================================================== */
  async function onSubmit(data: ReviewerValues) {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const payload = {
        eventId,
        reviewerName: data.reviewerName,
        email: data.email,
        status: data.status,
        categories: Object.entries(
          data.abstractCategorySelections ?? {}
        ).map(([categoryId, selectedOption]) => ({
          categoryId,
          selectedOption,
        })),
      };

      let res;

      if (defaultValues?._id) {
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/reviewers/${defaultValues._id}`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          }
        );
      } else {
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/reviewers`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          }
        );
      }

      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      toast.success(
        defaultValues?._id
          ? "Reviewer updated successfully"
          : "Reviewer created successfully",
        { description: getIndianFormattedDate() }
      );

      onSave(result.data);
      form.reset(mappedDefaults);
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  /* =====================================================
     UI
  ===================================================== */
  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scroll mb-24">
        <Form {...form}>
          <form
            id="reviewer-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 p-4"
          >
            {/* Reviewer Name */}
            <FormField
              control={form.control}
              name="reviewerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reviewer Name *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Enter reviewer name"
                      icon={<FaUser />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Enter email"
                      icon={<FaEnvelope />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* ================= DYNAMIC ABSTRACT CATEGORIES ================= */}
            {loadingCategories ? (
              <p className="text-sm text-muted-foreground">
                Loading abstract categories…
              </p>
            ) : categories.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No abstract categories available
              </p>
            ) : (
              categories.map((category) => (
                <FormField
                  key={category._id}
                  control={form.control}
                  name={`abstractCategorySelections.${category._id}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{category.categoryLabel}</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full p-3">
                            <SelectValue
                              placeholder={`Select ${category.categoryLabel}`}
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {category.categoryOptions.map((opt) => (
                            <SelectItem key={opt} value={opt}>
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))
            )}

            {/* Status */}
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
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
      <div className="sticky bottom-0 border-t px-6 py-4 flex justify-between bg-white">
        <SheetClose asChild>
          <Button variant="outline" disabled={loading}>
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="reviewer-form"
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
