"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SheetClose,
  toast,
  pickupPointType,
  Input,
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

import { AllTravelSchema} from "@/validations/travelSchema";
import InputWithIcon from "@/components/InputWithIcon";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { FaMap } from "react-icons/fa";
import { fetcher } from "@/lib/fetcher";
import { DateTimePicker } from "@/components/DateTimePicker";

type Props = {
  eventId: string;
  defaultValues?: any;
  onSave: (entry: any) => void;
};

export default function TravelForm({ eventId, defaultValues, onSave }: Props) {
  const [loading, setLoading] = useState(false);
  const [openReg, setOpenReg] = useState(false);
  const [openAgent, setOpenAgent] = useState(false);

  const brochureInputRef = useRef<HTMLInputElement | null>(null);
  const [brochureName, setBrochureName] = useState<string | null>(
    defaultValues?.idUpload || null
  );

  const resetBrochure = () => {
    if (defaultValues?.idUpload) {
      form.setValue("idUpload", defaultValues.idUpload, {
        shouldValidate: true,
      });
      setBrochureName(defaultValues.idUpload);
    } else {
      form.setValue("idUpload", "", { shouldValidate: true });
      setBrochureName(null);
    }

    if (brochureInputRef.current) {
      brochureInputRef.current.value = "";
    }
  };

  const handleBrochureChange = (files?: FileList) => {
    if (!files || !files[0]) return;

    const file = files[0];

    if (file.type !== "application/pdf") {
      toast.error("Only PDF files are allowed");
      resetBrochure();
      return;
    }

    if (file.size < 1 * 1024) {
      toast.error("File must be at least 1 KB");
      resetBrochure();
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("File must be ≤ 2 MB");
      resetBrochure();
      return;
    }

    setBrochureName(file.name);
    form.setValue("idUpload", files, { shouldValidate: true });
  };

  const {
    data: regData,
    isLoading: regLoading,
  } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/registrations`,
    fetcher
  );

  const {
    data: agentData,
    isLoading: agentLoading,
  } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/travel-agents/active`,
    fetcher
  );

  const registrations: any[] = useMemo(() => regData?.data ?? [], [regData]);
  const agents: any[] = useMemo(() => agentData?.data ?? [], [agentData]);

 const form = useForm<any>({
  resolver: zodResolver(AllTravelSchema as any),
  defaultValues: {
    eventId: eventId,

    eventRegistrationId:
      defaultValues?.eventRegistrationId?._id ||
      defaultValues?.eventRegistrationId ||
      "",

    travelAgentId:
      defaultValues?.travelAgentId?._id ||
      defaultValues?.travelAgentId ||
      "",

    idUpload: defaultValues?.idUpload || "",
    fullName: defaultValues?.fullName || "",

    // ✅ DATE FIX (IMPORTANT)
    arrivalPickupDateTime: defaultValues?.arrivalPickupDateTime
      ? new Date(defaultValues.arrivalPickupDateTime)
      : undefined,

    departurePickupDateTime: defaultValues?.departurePickupDateTime
      ? new Date(defaultValues.departurePickupDateTime)
      : undefined,

    arrivalPickupPoint: defaultValues?.arrivalPickupPoint || "",
    arrivalPickupPointType: defaultValues?.arrivalPickupPointType || "",
    arrivalDropOffPoint: defaultValues?.arrivalDropOffPoint || "",

    departurePickupPoint: defaultValues?.departurePickupPoint || "",
    departurePickupPointType: defaultValues?.departurePickupPointType || "",
    departureDropOffPoint: defaultValues?.departureDropOffPoint || "",

    _id: defaultValues?._id || undefined,
  },
});

  const registrationLabel = (id?: string) => {
    if (!id) return "";
    const reg = registrations.find((r) => r._id === id);
    return reg ? `${reg.name}` : id;
  };

  const agentLabel = (id?: string) => {
    if (!id) return "";
    const a = agents.find((x) => x._id === id);
    return a ? `${a.agentName}` : id;
  };

  async function onSubmit(data: any) {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const formData = new FormData();

      Object.entries(data).forEach(([key, value]) => {
        if (!value) return;

        if (value instanceof Date) {
          formData.append(key, value.toISOString());
          return;
        }

        if (key === "idUpload") {
          if (value instanceof FileList) {
            formData.append("idUpload", value[0]);
          } else if (value instanceof File || value instanceof Blob) {
            formData.append("idUpload", value);
          }
          return;
        }

        formData.append(key, value as string);
      });

      let url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/travel`;
      let method: "POST" | "PUT" = "POST";

      if (defaultValues?._id) {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/travel/${defaultValues._id}`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      toast.success("Saved successfully!", {
        description: getIndianFormattedDate(),
      });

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
          <form id="travel-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 p-4">
            <FormField
              control={form.control}
              name="eventRegistrationId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Delegate *</FormLabel>

                  <Popover open={openReg} onOpenChange={setOpenReg}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={`w-full justify-between ${!field.value ? "text-muted-foreground" : ""}`}
                        >
                          {field.value ? registrationLabel(field.value) : "Select delegate"}
                          <ChevronsUpDown className="ml-2 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>

                    <PopoverContent
                      align="start"
                      side="bottom"
                      className="
            w-[var(--radix-popover-trigger-width)] 
            p-0 
            max-h-[50vh] 
            sm:max-h-[40vh] 
            md:max-h-[35vh] 
            overflow-y-auto
          "
                    >
                      <Command>
                        <CommandInput placeholder="Search delegate..." />

                       <CommandList className="max-h-full">
                          {regLoading && <div className="p-2 text-sm">Loading delegates...</div>}

                          {!regLoading && registrations.length === 0 && (
                            <CommandEmpty>No delegate found.</CommandEmpty>
                          )}

                          <CommandGroup>
                            {registrations.map((r) => {
                              const label = `${r.prefix ? r.prefix + " " : ""}${r.name}`;
                              const mobile = r.mobile || "";

                              return (
                                <CommandItem
                                  key={r._id}
                                  value={`${label} ${mobile} ${r.regNum || ""}`}
                                  onSelect={() => {
                                    form.setValue("eventRegistrationId", r._id);
                                    setOpenReg(false);
                                  }}
                                >
                                  <div className="flex items-center justify-between w-full">

                                    {/* LEFT SIDE */}
                                    <div className="flex flex-col leading-tight">
                                      <span>{label}</span>

                                      {(mobile || r.regNum) && (
                                        <span className="text-xs text-gray-500">
                                          {[mobile, r.regNum].filter(Boolean).join(" - ")}
                                        </span>
                                      )}
                                    </div>

                                    {/* SELECTED ICON */}
                                    {field.value === r._id && (
                                      <Check className="opacity-100" />
                                    )}

                                  </div>
                                </CommandItem>
                              );
                            })}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>

                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel> Full Name (As per Government ID) *</FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} icon={<FaMap />} placeholder="Enter full name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="idUpload"
              render={() => (
                <FormItem>
                  <FormLabel>Upload Government ID (PDF only)</FormLabel>

                  <Input
                    ref={brochureInputRef}
                    type="file"
                    accept="application/pdf"
                    onChange={(e) =>
                      handleBrochureChange(e.target.files || undefined)
                    }
                  />

                  <p className="text-xs text-gray-500 mt-1">
                    PDF only · Min 1KB · Max 2MB
                  </p>

                  {brochureName && (
                    <div className="mt-2 text-sm text-green-600">
                      {typeof brochureName === "string"
                        ? brochureName.split("/").pop()
                        : brochureName}
                    </div>
                  )}

                  <FormMessage />
                </FormItem>
              )}
            />

            <h3 className="text-lg font-semibold mt-4">Arrival Details</h3>

            <FormField
              control={form.control}
              name="arrivalPickupPoint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Arrival Pickup Point *</FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} icon={<FaMap />} placeholder="Arrival Pickup Point" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="arrivalPickupPointType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Arrival Pickup Type *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {pickupPointType.map((s) => (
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
              <FormField
                control={form.control}
                name="arrivalPickupDateTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Arrival Date & Time *</FormLabel>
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

            <FormField
              control={form.control}
              name="arrivalDropOffPoint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Arrival Drop Point *</FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} icon={<FaMap />} placeholder="Arrival Drop Point" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <h3 className="text-lg font-semibold mt-6">Departure Details</h3>

            <FormField
              control={form.control}
              name="departurePickupPoint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Departure Pickup Point *</FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} icon={<FaMap />} placeholder="Departure Pickup Point" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="departurePickupPointType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Departure Pickup Type *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {pickupPointType.map((s) => (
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
            
              <FormField
                control={form.control}
                name="departurePickupDateTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Departure Date & Time *</FormLabel>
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

            <FormField
              control={form.control}
              name="departureDropOffPoint"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Departure Drop Point *</FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} icon={<FaMap />} placeholder="Departure Drop Point" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />


            <FormField
              control={form.control}
              name="travelAgentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Travel Agent *</FormLabel>

                  <Popover open={openAgent} onOpenChange={setOpenAgent}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={`w-full justify-between ${!field.value ? "text-muted-foreground" : ""}`}
                        >
                          {field.value ? agentLabel(field.value) : "Select travel agent"}
                          <ChevronsUpDown className="ml-2 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>

                    <PopoverContent
                      align="start"
                      side="bottom"
                      className="
            w-[var(--radix-popover-trigger-width)] 
            p-0 
            max-h-[50vh] 
            sm:max-h-[40vh] 
            md:max-h-[35vh] 
            overflow-y-auto
          "
                    >
                      <Command>
                        <CommandInput placeholder="Search travel agent..." />

                        <CommandList>
                          {agentLoading && <div className="p-2 text-sm">Loading agents...</div>}

                          {!agentLoading && agents.length === 0 && (
                            <CommandEmpty>No agent found.</CommandEmpty>
                          )}
                    

                          <CommandGroup>
                            {agents.map((a) => {
                              const label = `${a.agentName}${a.company ? ` (${a.company})` : ""}`;

                              return (
                                <CommandItem
                                  key={a._id}
                                  value={label}
                                  onSelect={() => {
                                    form.setValue("travelAgentId", a._id);
                                    setOpenAgent(false);
                                  }}
                                >
                                  <div className="flex items-center justify-between w-full">
                                    <div>{label}</div>
                                    {field.value === a._id && <Check className="opacity-100" />}
                                  </div>
                                </CommandItem>
                              );
                            })}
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

      {/* Footer */}
      <div className="sticky bottom-0 left-0 right-0 border-t px-6 py-4 flex justify-between bg-white">
        <SheetClose asChild>
          <Button type="button" variant="outline" disabled={loading}>
            Close
          </Button>
        </SheetClose>

        <Button type="submit" form="travel-form" disabled={loading} className="bg-sky-800 text-white hover:bg-sky-900">
          {loading ? (defaultValues?._id ? "Updating..." : "Creating...") : defaultValues?._id ? "Update" : "Create"}
        </Button>
      </div>
    </div>
  );
}
