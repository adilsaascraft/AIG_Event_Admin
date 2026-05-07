"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import {
  RecordIncomeSchema,
  RecordIncomeValues,
} from "@/validations/accountingSchema";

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
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  toast,
} from "@/lib/imports";

import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { DateTimePicker } from "@/components/DateTimePicker";

type Sponsor = {
  _id: string;
  sponsorName: string;
};

type Props = {
  defaultValues?: Partial<RecordIncomeValues & { _id: string }>;
  onSave: (data: any) => void;
};

export default function AddRecordIncomeForm({
  defaultValues,
  onSave,
}: Props) {
  const { eventId } = useParams();
  const [loading, setLoading] = useState(false);
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [dropdownLoading, setDropdownLoading] = useState(true);

  // ================= FORM =================
  const form = useForm<RecordIncomeValues>({
    resolver: zodResolver(RecordIncomeSchema),
    defaultValues: {
      sponsorId: "",
      amountReceived: undefined,
      dateTime: defaultValues?.dateTime
      ? new Date(defaultValues.dateTime)
      : undefined,
      utrNumber: "",
      ...defaultValues,
    },
  });

  // ================= FETCH SPONSORS =================
  useEffect(() => {
    const token = localStorage.getItem("token");

    async function fetchSponsors() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/sponsors/active`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const result = await res.json();
        if (!res.ok) throw new Error(result.message);

        setSponsors(result.data || []);
      } catch (err: any) {
        toast.error(err.message || "Failed to load sponsors");
      } finally {
        setDropdownLoading(false);
      }
    }

    fetchSponsors();
  }, [eventId]);

  // ================= EDIT MODE RESET =================
  useEffect(() => {
    if (defaultValues) {
      form.reset(defaultValues);
    }
  }, [defaultValues]);

  // ================= SUBMIT =================
  async function onSubmit(data: RecordIncomeValues) {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const payload = {
        sponsorId: data.sponsorId || undefined,
        amountReceived: data.amountReceived,
        dateTime: data.dateTime,
        utrNumber: data.utrNumber,
      };

      let res;

      if (defaultValues?._id) {
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/income-record/${defaultValues._id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          }
        );
      } else {
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/income-record`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          }
        );
      }

      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      toast.success(
        defaultValues?._id
          ? "Income updated successfully!"
          : "Income recorded successfully!",
        {
          description: getIndianFormattedDate(),
        }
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

      {/* FORM */}
      <div className="flex-1 overflow-y-auto custom-scroll mb-24">
        <Form {...form}>
          <form
            id="record-income-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 px-3"
          >

            {/* Sponsor Dropdown */}
            <FormField
              control={form.control}
              name="sponsorId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sponsor *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={dropdownLoading}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select Sponsor" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      {sponsors.map((s) => (
                        <SelectItem key={s._id} value={s._id}>
                          {s.sponsorName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Amount */}
            <FormField
              control={form.control}
              name="amountReceived"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount Received *</FormLabel>
                  <FormControl>
                    <input
                      type="number"
                      placeholder="Enter amount"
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

            {/* UTR */}
            <FormField
              control={form.control}
              name="utrNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>UTR Number *</FormLabel>
                  <FormControl>
                    <input
                      {...field}
                      placeholder="Enter UTR number"
                      className="w-full border rounded-md p-2"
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

          </form>
        </Form>
      </div>

      {/* FOOTER */}
      <div className="sticky bottom-0 border-t px-6 py-4 flex justify-between">
        <SheetClose asChild>
          <Button variant="outline" disabled={loading}>
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="record-income-form"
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