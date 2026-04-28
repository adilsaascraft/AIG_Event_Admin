"use client";

import React, { useEffect, useMemo, useState } from "react";
import { TravelAgentSchema, TravelAgentValues, } from "@/validations/travelSchema";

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
} from "@/lib/imports";

import InputWithIcon from "@/components/InputWithIcon";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { FaUserPlus, FaEnvelope, FaPhone, FaMap } from "react-icons/fa";

type AddTravelAgentFormProps = {
  eventId: string;
  defaultValues?: any; // populated object when editing
  onSave: (entry: any) => void;
};

export default function AddTravelAgentForm({
  eventId,
  defaultValues,
  onSave,
}: AddTravelAgentFormProps) {
  const [loading, setLoading] = useState(false);

  // -----------------------------
  // MAP DEFAULT VALUES (EDIT MODE)
  // -----------------------------
  const mappedDefaults = useMemo(() => {
    return {
      _id: defaultValues?._id ?? undefined,
      eventId: eventId,
      agentName: defaultValues?.agentName ?? "",
      email: defaultValues?.email ?? "",
      mobile: defaultValues?.mobile ?? "",
      company: defaultValues?.company ?? "",
      city: defaultValues?.city ?? "",
      status: defaultValues?.status ?? "Active",
    } as Partial<TravelAgentValues>;
  }, [defaultValues, eventId]);

  const form = useForm<TravelAgentValues>({
    resolver: zodResolver(TravelAgentSchema),
    defaultValues: mappedDefaults,
  });

  // Reset form on edit
  useEffect(() => {
    if (defaultValues) form.reset(mappedDefaults);
  }, [defaultValues, mappedDefaults, form]);

  // -----------------------------
  // SUBMIT HANDLER
  // -----------------------------
  async function onSubmit(data: TravelAgentValues) {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const payload = {
        eventId,
        agentName: data.agentName,
        email: data.email,
        mobile: data.mobile,
        company: data.company,
        city: data.city,
        status: data.status,
      };

      let res;

      if (defaultValues?._id) {
        // UPDATE
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/travel-agents/${defaultValues._id}`,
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
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/travel-agents`,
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
          ? "Agent updated successfully!"
          : "Agent created successfully!",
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

  // -----------------------------
  // RENDER
  // -----------------------------
  return (
    <div className="flex flex-col h-screen">
        <div className="flex-1 overflow-y-auto custom-scroll mb-24">
      <Form {...form}>
        <form
          id="organizer-form"
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4 p-4"
        >
          {/* AGENT NAME */}
          <FormField
            control={form.control}
            name="agentName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Agent Name *</FormLabel>
                <FormControl>
                  <InputWithIcon
                    {...field}
                    placeholder="Enter agent name"
                    icon={<FaUserPlus />}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* EMAIL */}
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

          {/* MOBILE */}
          <FormField
            control={form.control}
            name="mobile"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mobile *</FormLabel>
                <FormControl>
                  <InputWithIcon
                    {...field}
                    placeholder="Enter mobile number"
                    maxLength={10}
                    inputMode="numeric"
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

          {/* COMPANY */}
          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Company *</FormLabel>
                <FormControl>
                  <InputWithIcon
                    {...field}
                    placeholder="Enter company name"
                    icon={<FaMap />}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* CITY */}
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel>City *</FormLabel>
                <FormControl>
                  <InputWithIcon
                    {...field}
                    placeholder="Enter city name"
                    icon={<FaMap />}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* STATUS */}
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="w-full p-3">
                      <SelectValue placeholder="Select Status" />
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

      {/* FOOTER */}
      <div className="sticky bottom-0 left-0 right-0 border-t px-6 py-4 flex justify-between bg-white">
        <SheetClose asChild>
          <Button type="button" variant="outline" disabled={loading}>
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="organizer-form"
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
