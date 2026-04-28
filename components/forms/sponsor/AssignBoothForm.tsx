"use client";

import { useEffect, useState } from "react";
import { AssignBoothSchema, AssignBoothValues } from "@/validations/sponsorSchema";
import { zodResolver, useForm, Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/lib/imports";
import { Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SheetClose, toast } from "@/lib/imports";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

type Sponsor = {
  _id: string;
  sponsorName: string;
};

type Booth = {
  _id: string;
  booth: string;
};

type Props = {
  eventId: string;
  defaultValues?: Partial<AssignBoothValues & { _id: string }>;
  onSave: (data: any) => void;
};

export default function AssignBoothForm({
  eventId,
  defaultValues,
  onSave,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [dropdownLoading, setDropdownLoading] = useState(true);

  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [booths, setBooths] = useState<Booth[]>([]);

  const form = useForm<AssignBoothValues>({
    resolver: zodResolver(AssignBoothSchema),
    defaultValues: {
      sponsorId: "",
      sponsorName: "",
      boothId: "",
      booth: "",
      ...defaultValues,
    },
  });

  // ================= FETCH DROPDOWNS =================
  useEffect(() => {
    const token = localStorage.getItem("token");

    async function fetchDropdowns() {
      try {
        setDropdownLoading(true);

        const [sponsorRes, boothRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/sponsors/active`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/booths/active`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const sponsorData = await sponsorRes.json();
        const boothData = await boothRes.json();

        if (!sponsorRes.ok) throw new Error(sponsorData.message);
        if (!boothRes.ok) throw new Error(boothData.message);

        setSponsors(sponsorData.data || []);
        setBooths(boothData.data || []);
      } catch (err: any) {
        toast.error(err.message || "Failed to load dropdowns");
      } finally {
        setDropdownLoading(false);
      }
    }

    fetchDropdowns();
  }, [eventId]);

  // ================= RESET FOR EDIT =================
  useEffect(() => {
    if (defaultValues) {
      form.reset(defaultValues);
    }
  }, [defaultValues]);

  // ================= SUBMIT =================
  async function onSubmit(data: AssignBoothValues) {
  try {
    setLoading(true);

    const token = localStorage.getItem("token");
    if (!token) throw new Error("Unauthorized");

    const payload = {
      eventId,
      sponsorBoothId: data.boothId,
      sponsorIds: [data.sponsorId],
    };

    let url = "";
    let method = "";

    if (defaultValues?._id) {
      url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/assign-booth/${defaultValues._id}`;
      method = "PUT";
    } else {
      url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/assign-booth`;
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

    const result = await res.json();
    if (!res.ok) throw new Error(result.message);

    toast.success(
      defaultValues?._id
        ? "Booth updated successfully"
        : "Booth assigned successfully"
    );

    onSave(result.data);
    form.reset();
  } catch (err: any) {
    toast.error(err.message || "Something went wrong");
  } finally {
    setLoading(false);
  }
}

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto p-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

            {/* Sponsor Dropdown */}
            <FormField
              control={form.control}
              name="sponsorId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sponsor *</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      const selected = sponsors.find((s) => s._id === value);
                      form.setValue("sponsorName", selected?.sponsorName || "");
                    }}
                    defaultValue={field.value}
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

            {/* Booth Dropdown */}
            <FormField
              control={form.control}
              name="boothId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Booth *</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      const selected = booths.find((b) => b._id === value);
                      form.setValue("booth", selected?.booth || "");
                    }}
                    defaultValue={field.value}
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

          </form>
        </Form>
      </div>

      {/* Footer */}
      <div className="border-t p-4 flex justify-between">
        <SheetClose asChild>
          <Button variant="outline">Close</Button>
        </SheetClose>

        <Button
          type="submit"
          form="form"
          onClick={form.handleSubmit(onSubmit)}
          disabled={loading}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          {loading
            ? defaultValues?._id
              ? "Updating..."
              : "Assigning..."
            : defaultValues?._id
            ? "Update"
            : "Assign"}
        </Button>
      </div>
    </div>
  );
}