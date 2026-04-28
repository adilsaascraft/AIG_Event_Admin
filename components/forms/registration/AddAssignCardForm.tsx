"use client";

import React, { useMemo, useState } from "react";
import useSWR from "swr";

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
  SheetClose,
  toast,
} from "@/lib/imports";

import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/lib/imports";

import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  Check,
  ChevronsUpDown,
} from "@/lib/imports";

import {
  AssignProfileSchema,
  AssignProfileValues,
} from "@/validations/registrationSchema";

import { fetcher } from "@/lib/fetcher";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

// ================= TYPES =================

type CardProfile = {
  _id: string;
  CardProfileName: string;
};

type Registration = {
  _id: string;
  prefix: string;
  name: string;
  mobile: string;
  regNum: string;
};

// ================= COMPONENT =================

export default function AddAssignCardForm({ eventId, onSave }: any) {
  const [loading, setLoading] = useState(false);

  const [openProfile, setOpenProfile] = useState(false);
  const [openRegistration, setOpenRegistration] = useState(false);

  // ================= FETCH =================

  // ✅ CARD PROFILES
  const { data: profileData } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/card-profiles/active`,
    fetcher
  );

  // ✅ REGISTRATIONS (NEW)
  const { data: regData, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/registrations`,
    fetcher
  );

  const cardProfiles: CardProfile[] = useMemo(
    () => profileData?.data ?? [],
    [profileData]
  );

  const registrations: Registration[] = useMemo(
    () => regData?.data ?? [],
    [regData]
  );

  // ================= FORM =================

  const form = useForm<AssignProfileValues>({
    resolver: zodResolver(AssignProfileSchema),
    defaultValues: {
      cardProfileId: "",
      eventRegistrationId: [],
    },
  });

  // ================= HELPERS =================

  const getProfileLabel = (id?: string) => {
    const p = cardProfiles.find((x) => x._id === id);
    return p ? p.CardProfileName : "Select card profile";
  };

  const getRegistrationLabel = (id: string) => {
    const r = registrations.find((x) => x._id === id);
    if (!r) return id;

    return `${r.prefix} ${r.name} (${r.regNum}) - ${r.mobile}`;
  };

  const toggleRegistration = (id: string) => {
    const current = form.getValues("eventRegistrationId");

    if (current.includes(id)) {
      form.setValue(
        "eventRegistrationId",
        current.filter((x) => x !== id)
      );
    } else {
      form.setValue("eventRegistrationId", [...current, id]);
    }
  };

  const removeRegistration = (id: string) => {
    const current = form.getValues("eventRegistrationId");
    form.setValue(
      "eventRegistrationId",
      current.filter((x) => x !== id)
    );
  };

  // ================= SUBMIT =================

  const onSubmit = async (values: AssignProfileValues) => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/assign-profile`,
        {
          method: "POST", // ✅ POST payload
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(values),
        }
      );

      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      toast.success("Profile assigned successfully!", {
        description: getIndianFormattedDate(),
      });

      form.reset();
      mutate();
      onSave();

    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌");
    } finally {
      setLoading(false);
    }
  };

  // ================= UI =================

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto mb-24">
        <Form {...form}>
          <form
            id="assign-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 p-4"
          >

            {/* ================= CARD PROFILE ================= */}
            <FormField
              control={form.control}
              name="cardProfileId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Card Profile *</FormLabel>

                  <Popover open={openProfile} onOpenChange={setOpenProfile}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button variant="outline" className="w-full justify-between">
                          {field.value
                            ? getProfileLabel(field.value)
                            : "Select card profile"}
                          <ChevronsUpDown className="ml-2 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>

                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search profile..." />
                        <CommandList>
                          <CommandEmpty>No profile found</CommandEmpty>

                          <CommandGroup>
                            {cardProfiles.map((p) => (
                              <CommandItem
                                key={p._id}
                                onSelect={() => {
                                  field.onChange(p._id);
                                  setOpenProfile(false);
                                }}
                              >
                                <div className="flex justify-between w-full">
                                  <div>{p.CardProfileName}</div>
                                  {field.value === p._id && <Check />}
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>

                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* ================= REGISTRATION MULTI ================= */}
            <FormField
              control={form.control}
              name="eventRegistrationId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Attendee *</FormLabel>

                  <Popover open={openRegistration} onOpenChange={setOpenRegistration}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button variant="outline" className="w-full justify-between">
                          {field.value.length > 0
                            ? "Attendees selected"
                            : "Select attendees"}
                          <ChevronsUpDown className="ml-2 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>

                    <PopoverContent className="w-full p-0 max-h-72 overflow-y-auto">
                      <Command>
                        <CommandInput placeholder="Search attendee..." />
                        <CommandList>
                          <CommandEmpty>No registrations found</CommandEmpty>

                          <CommandGroup>
                            {registrations.map((r) => {
                              const selected = field.value.includes(r._id);

                              return (
                                <CommandItem
                                  key={r._id}
                                  onSelect={() => toggleRegistration(r._id)}
                                >
                                  <div className="flex justify-between w-full">
                                    <div>
                                      {r.prefix} {r.name} ({r.regNum}) - {r.mobile}
                                    </div>
                                    {selected && <Check />}
                                  </div>
                                </CommandItem>
                              );
                            })}
                          </CommandGroup>

                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>

                  {/* Selected Chips */}
                  {field.value.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {field.value.map((id) => (
                        <div
                          key={id}
                          className="flex items-center gap-2 px-3 py-1 rounded-md bg-sky-100 text-sky-900 text-sm"
                        >
                          <span>{getRegistrationLabel(id)}</span>
                          <button
                            type="button"
                            onClick={() => removeRegistration(id)}
                            className="text-sky-700 hover:text-red-500"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <FormMessage />
                </FormItem>
              )}
            />

          </form>
        </Form>
      </div>

      {/* FOOTER */}
      <div className="sticky bottom-0 border-t px-6 py-4 flex justify-between bg-white">
        <SheetClose asChild>
          <Button variant="outline" disabled={loading}>
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="assign-form"
          disabled={loading}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          {loading ? "Assigning..." : "Assign"}
        </Button>
      </div>
    </div>
  );
}