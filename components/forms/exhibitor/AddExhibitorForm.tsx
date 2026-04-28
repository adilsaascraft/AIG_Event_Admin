"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AddExhibitorSchema,
  AddExhibitorValues,
} from "@/validations/exhibitorSchema";

import {
  zodResolver,
  useForm,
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

import InputWithIcon from "@/components/InputWithIcon";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { FaUserPlus, FaUser, FaEnvelope, FaPhone, FaMap } from "react-icons/fa";

type BoothType = {
  _id: string;
  booth: string;
};

type CategoryType = {
  _id: string;
  categoryName: string;
};

type AddExhibitorFormProps = {
  eventId: string;
  defaultValues?: any;
  onSave: (entry: any) => void;
};

export default function AddExhibitorForm({
  eventId,
  defaultValues,
  onSave,
}: AddExhibitorFormProps) {
  const [loading, setLoading] = useState(false);
  const [booths, setBooths] = useState<BoothType[]>([]);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [dropdownLoading, setDropdownLoading] = useState(true);

  // --- Map incoming defaultValues to shape that matches Zod schema ---
  const mappedDefaults = useMemo(() => {
    const base = {
      eventId: eventId || "",
      exhibitorName: "",
      contactPersonName: "",
      email: "",
      mobile: "",
      additionalEmail: "",
      gstNumber: "",
      companyAddress: "",
      exhibitorBooth: "",
      exhibitorCategory: "",
      status: "Active",
    } as Partial<AddExhibitorValues>;

    if (!defaultValues) return base;

    return {
      ...base,
      // keep eventId as the string from props (not the populated object)
      eventId: eventId,
      exhibitorName: defaultValues.exhibitorName ?? "",
      contactPersonName: defaultValues.contactPersonName ?? "",
      email: defaultValues.email ?? "",
      mobile: defaultValues.mobile ?? "",
      additionalEmail: defaultValues.additionalEmail ?? "",
      gstNumber: defaultValues.gstNumber ?? "",
      companyAddress: defaultValues.companyAddress ?? "",
      // exhibitorBooth: if API gives populated object, use its _id; if it's already an id, use it
      exhibitorBooth:
        defaultValues.exhibitorBooth?._id ??
        defaultValues.exhibitorBooth ??
        "",
      // exhibitorCategory: API returns string in your sample, but handle object just in case
      exhibitorCategory:
        (typeof defaultValues.exhibitorCategory === "string"
          ? defaultValues.exhibitorCategory
          : defaultValues.exhibitorCategory?.categoryName) ?? "",
      status: defaultValues.status ?? "Active",
      _id: defaultValues._id ?? undefined,
    } as Partial<AddExhibitorValues>;
  }, [defaultValues, eventId]);

  const form = useForm<AddExhibitorValues>({
    resolver: zodResolver(AddExhibitorSchema),
    defaultValues: mappedDefaults as any,
  });

  // If defaultValues changes (edit mode), reset the form to mapped defaults
  useEffect(() => {
    if (defaultValues) {
      form.reset(mappedDefaults as any);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues, mappedDefaults]);

  // --------------------------
  // Fetch Booths & Categories
  // --------------------------
  useEffect(() => {
    const token = localStorage.getItem("token");

    async function fetchDropdowns() {
      try {
        setDropdownLoading(true);

        const [boothRes, categoryRes] = await Promise.all([
          fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/exhibitor-booths/active`,
            { headers: { Authorization: `Bearer ${token}` } }
          ),
          fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/exhibitor-categories/active`,
            { headers: { Authorization: `Bearer ${token}` } }
          ),
        ]);

        const boothData = await boothRes.json();
        const categoryData = await categoryRes.json();

        setBooths(boothData.data || []);
        setCategories(categoryData.data || []);
      } catch {
        toast.error("Failed to load dropdowns ❌");
      } finally {
        setDropdownLoading(false);
      }
    }

    fetchDropdowns();
  }, [eventId]);

  // When dropdowns finish loading, ensure the booth select shows the correct id (edit mode)
  useEffect(() => {
    if (!dropdownLoading && defaultValues?.exhibitorBooth) {
      // mappedDefaults already mapped exhibitorBooth to id (if available), so set value again
      form.setValue("exhibitorBooth", mappedDefaults.exhibitorBooth as string);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dropdownLoading, mappedDefaults, defaultValues]);

  // --------------------------
  // SUBMIT HANDLER
  // --------------------------
  async function onSubmit(data: AddExhibitorValues) {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      // For safety ensure eventId is string (use prop)
      const payload = {
        eventId,
        exhibitorName: data.exhibitorName,
        contactPersonName: data.contactPersonName,
        email: data.email,
        mobile: data.mobile,
        additionalEmail: data.additionalEmail,
        gstNumber: data.gstNumber,
        companyAddress: data.companyAddress,
        exhibitorBooth: data.exhibitorBooth,
        exhibitorCategory: data.exhibitorCategory,
        status: data.status ?? "Active",
      };

      // helpful debug — remove in prod
      console.debug("Submitting exhibitor payload:", payload, {
        editingId: defaultValues?._id,
      });

      let res;
      if (defaultValues?._id) {
        // EDIT
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/exhibitors/${defaultValues._id}`,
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
        // CREATE
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/exhibitors`,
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
      if (!res.ok) throw new Error(result.message || "Failed to save data");

      toast.success(
        defaultValues?._id
          ? "Exhibitor updated successfully!"
          : "Exhibitor created successfully!",
        { description: getIndianFormattedDate() }
      );

      onSave(result.data);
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
          id="exhibitor-form"
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4 p-4"
        >
          {/* Exhibitor Name */}
          <FormField
            control={form.control}
            name="exhibitorName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Exhibitor Name *</FormLabel>
                <FormControl>
                  <InputWithIcon
                    {...field}
                    placeholder="Enter exhibitor name"
                    icon={<FaUserPlus />}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Contact Person */}
          <FormField
            control={form.control}
            name="contactPersonName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contact Person *</FormLabel>
                <FormControl>
                  <InputWithIcon
                    {...field}
                    placeholder="Enter contact person name"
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

          {/* Mobile */}
          <FormField
            control={form.control}
            name="mobile"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mobile *</FormLabel>
                <FormControl>
                  <InputWithIcon
                    {...field}
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="Enter mobile number"
                    icon={<FaPhone />}
                    onInput={(e) => {
                      const input = e.currentTarget;
                      input.value = input.value.replace(/\D/g, "").slice(0, 10);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* GST */}
          <FormField
            control={form.control}
            name="gstNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>GST Number</FormLabel>
                <FormControl>
                  <InputWithIcon
                    {...field}
                    placeholder="Enter GST number"
                    maxLength={15}
                    value={field.value?.toUpperCase() || ""}
                    onChange={(e) =>
                      field.onChange(e.target.value.toUpperCase())
                    }
                    icon={<FaUserPlus />}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Company Address */}
          <FormField
            control={form.control}
            name="companyAddress"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Company Address *</FormLabel>
                <FormControl>
                  <InputWithIcon
                    {...field}
                    placeholder="Enter company address"
                    icon={<FaMap />}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Additional Email */}
          <FormField
            control={form.control}
            name="additionalEmail"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Additional Email (Optional)</FormLabel>
                <FormControl>
                  <InputWithIcon
                    {...field}
                    placeholder="Enter additional email"
                    icon={<FaEnvelope />}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Booth Dropdown */}
          <FormField
            control={form.control}
            name="exhibitorBooth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Exhibitor Booth *</FormLabel>
                <Select
                  onValueChange={(v) => field.onChange(v)}
                  value={field.value || ""}
                  disabled={dropdownLoading}
                >
                  <FormControl>
                    <SelectTrigger className="w-full p-3">
                      <SelectValue placeholder="Select Booth" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {booths.map((b) => (
                      <SelectItem key={b._id} value={b._id}>
                        {b.booth}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Category Dropdown */}
          <FormField
            control={form.control}
            name="exhibitorCategory"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Exhibitor Category *</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value || ""}
                  disabled={dropdownLoading}
                >
                  <FormControl>
                    <SelectTrigger className="w-full p-3">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c._id} value={c.categoryName}>
                        {c.categoryName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                <Select onValueChange={field.onChange} value={field.value || ""}>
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

      {/* Footer */}
      <div className="sticky bottom-0 left-0 right-0 border-t px-6 py-4 flex justify-between bg-white">
        <SheetClose asChild>
          <Button type="button" variant="outline" className="border border-gray-400" disabled={loading}>
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="exhibitor-form"
          disabled={loading}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          {loading ? (defaultValues?._id ? "Updating..." : "Creating...") : defaultValues?._id ? "Update" : "Create"}
        </Button>
      </div>
    </div>
  );
}
