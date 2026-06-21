"use client";
import useSWR from "swr";
import React, {
  useMemo,
  useState,
  useEffect,
} from "react";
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
import { getCategoryColor } from "@/utils/categoryColors";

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
  cardProfileId: CardProfile;

};

// ================= COMPONENT =================

export default function AddAssignCardForm({ eventId, onSave ,  defaultValues, }: any) {
  const [loading, setLoading] = useState(false);

  const [openProfile, setOpenProfile] = useState(false);
  const [openRegistration, setOpenRegistration] = useState(false);

  // ================= FETCH =================

  // ✅ CARD PROFILES
  const { data: profileData } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/card-profiles/active`,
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
      cardProfileId: defaultValues?.cardProfileId || '',
      eventRegistrationIds: defaultValues?.eventRegistrationIds || [],
    },
  });


 useEffect(() => {
  if (defaultValues) {
    form.reset({
      cardProfileId: defaultValues?.cardProfileId || '',
      eventRegistrationIds: defaultValues?.eventRegistrationIds || [],
    })
  }
}, [defaultValues, form]);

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

  // ================= SUBMIT =================

  const onSubmit = async (values: AssignProfileValues) => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/update-card-profile`,
        {
          method: "PUT",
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
            {/* ================= REGISTRATION MULTI SELECT ================= */}
            <FormField
              control={form.control}
              name="eventRegistrationIds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Attendee Name*</FormLabel>

                  <Popover
                    open={openRegistration}
                    onOpenChange={setOpenRegistration}
                  >
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className="w-full justify-between"
                        >
                          {field.value?.length > 0
                            ? `${field.value.length} attendee(s) selected`
                            : 'Select attendees'}

                          <ChevronsUpDown className="ml-2 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>

                    <PopoverContent className="w-full p-0 max-h-72">
                      <Command>
                        <CommandInput placeholder="Search attendee..." />

                        <CommandList>
                          <CommandEmpty>No registrations found</CommandEmpty>

                          <CommandGroup>
                            {registrations.map((r) => {
                              const selected = field.value?.includes(r._id)

                              return (
                                <CommandItem
                                  key={r._id}
                                  onSelect={() => {
                                    const current = field.value || []

                                    if (current.includes(r._id)) {
                                      field.onChange(
                                        current.filter((id) => id !== r._id),
                                      )
                                    } else {
                                      field.onChange([...current, r._id])
                                    }
                                  }}
                                >
                                  <div className="w-full flex flex-col">
                                    {/* Row 1 */}
                                    <div className="flex justify-between items-center">
                                      <div>
                                        {r.prefix} {r.name} ({r.regNum})
                                      </div>

                                      <Check
                                        className={
                                          selected ? 'opacity-100' : 'opacity-0'
                                        }
                                      />
                                    </div>

                                    {/* Row 2 */}
                                    <div className="flex justify-between items-center mt-1 text-sm text-gray-600">
                                      {/* Mobile */}
                                      <div>{r.mobile}</div>

                                      {/* Badge */}
                                      <div
                                        className="px-2 py-1 rounded-md text-xs font-semibold text-white"
                                        style={{
                                          backgroundColor: getCategoryColor(
                                            r.cardProfileId?._id || '',
                                          ),
                                        }}
                                      >
                                        {r.cardProfileId?.CardProfileName ||
                                          'N/A'}
                                      </div>
                                    </div>
                                  </div>
                                </CommandItem>
                              )
                            })}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>

                  {/* Selected Preview */}
                  {field.value?.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {field.value.map((id) => (
                        <div
                          key={id}
                          className="flex items-start justify-between rounded-md border bg-sky-50 px-2 py-2"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium break-words">
                              {getRegistrationLabel(id)}
                            </p>
                          </div>

                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 ml-1 text-red-500 hover:text-red-700 shrink-0"
                            onClick={() => {
                              field.onChange(
                                field.value.filter(
                                  (selectedId) => selectedId !== id,
                                ),
                              )
                            }}
                          >
                            ✕
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* ================= CARD PROFILE ================= */}
            <FormField
              control={form.control}
              name="cardProfileId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel> Badge Card Profile *</FormLabel>

                  <Popover open={openProfile} onOpenChange={setOpenProfile}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className="w-full justify-between"
                        >
                          {field.value
                            ? getProfileLabel(field.value)
                            : 'Select badge card profile'}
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
                                  field.onChange(p._id)
                                  setOpenProfile(false)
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
          {loading ? 'Assigning...' : 'Assign'}
        </Button>
      </div>
    </div>
  )
}