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
 AssignTravelSchema,
 AssignTravelValues,
} from "@/validations/travelSchema";

import { fetcher } from "@/lib/fetcher";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";


type Props = {
 eventId: string;
 onSave: () => void;
};

type MarketingTeam = {
  _id: string;
  contactPersonName: string;
  contactPersonMobile: string;
};

type Travel = {
  _id: string;
  eventRegistrationId: {
    prefix: string;
    name: string;
    mobile: string;
  };
};



export default function AssignTravelForm({ eventId, onSave }: Props) {
 const [loading, setLoading] = useState(false);

 const [openMarketing, setOpenMarketing] = useState(false);
 const [openTravel, setOpenTravel] = useState(false);

 // ========================
 // FETCH DATA
 // ========================
 const { data: marketingData } = useSWR(
  `${process.env.NEXT_PUBLIC_API_URL}/api/marketing-teams/active`,
  fetcher
 );

 const { data: travelData, mutate } = useSWR(
  `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/unassigned-travels`,
  fetcher
 );

 const marketingTeams: MarketingTeam[] = useMemo(
  () => marketingData?.data ?? [],
  [marketingData]
);

const travels: Travel[] = useMemo(
  () => travelData?.data ?? [],
  [travelData]
);

 // ========================
 // FORM
 // ========================
 const form = useForm<AssignTravelValues>({
  resolver: zodResolver(AssignTravelSchema),
  defaultValues: {
   marketingTeamId: "",
   travelIds: [],
  },
 });


 const removeTravel = (id: string) => {
  const current = form.getValues("travelIds");
  form.setValue(
   "travelIds",
   current.filter((x) => x !== id)
  );
 };

 // ========================
 // LABEL HELPERS
 // ========================
 const getMarketingLabel = (id?: string) => {
  const m = marketingTeams.find((x) => x._id === id);
  return m
   ? `${m.contactPersonName} (${m.contactPersonMobile})`
   : "Select marketing member";
 };

 const getTravelLabel = (id: string) => {
  const t = travels.find((x) => x._id === id);
  if (!t) return id;

  const r = t.eventRegistrationId;
  return `${r.prefix} ${r.name} (${r.mobile})`;
 };

 // ========================
 // MULTI SELECT HANDLER
 // ========================
 const toggleTravel = (id: string) => {
  const current = form.getValues("travelIds");

  if (current.includes(id)) {
   form.setValue(
    "travelIds",
    current.filter((x) => x !== id)
   );
  } else {
   form.setValue("travelIds", [...current, id]);
  }
 };

 // ========================
 // SUBMIT
 // ========================
 const onSubmit = async (values: AssignTravelValues) => {
  try {
   setLoading(true);

   const token = localStorage.getItem("token");

   const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/assign-travel`,
    {
     method: "POST",
     headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
     },
     body: JSON.stringify(values),
    }
   );

   const result = await res.json();

   if (!res.ok) throw new Error(result.message);

   toast.success("Travel assigned successfully!", {
    description: getIndianFormattedDate(),
   });

   form.reset();
   mutate(); // refresh unassigned list
   onSave();

  } catch (err: any) {
   toast.error(err.message || "Something went wrong ❌");
  } finally {
   setLoading(false);
  }
 };

 return (
  <div className="flex flex-col h-screen">
   <div className="flex-1 overflow-y-auto mb-24">
    <Form {...form}>
     <form
      id="assign-travel-form"
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-4 p-4"
     >
      {/* ========================
                MARKETING TEAM (SINGLE)
            ======================== */}
      <FormField
       control={form.control}
       name="marketingTeamId"
       render={({ field }) => (
        <FormItem>
         <FormLabel>Marketing Team Member Name*</FormLabel>

         <Popover open={openMarketing} onOpenChange={setOpenMarketing}>
          <PopoverTrigger asChild>
           <FormControl>
            <Button
             variant="outline"
             className="w-full justify-between"
            >
             {field.value
              ? getMarketingLabel(field.value)
              : "Select member"}
             <ChevronsUpDown className="ml-2 opacity-50" />
            </Button>
           </FormControl>
          </PopoverTrigger>

          <PopoverContent className="w-full p-0">
           <Command>
            <CommandInput placeholder="Search member..." />
            <CommandList>
             <CommandEmpty>No member found</CommandEmpty>
             <CommandGroup>
              {marketingTeams.map((m) => (
               <CommandItem
                key={m._id}
                onSelect={() => {
                 field.onChange(m._id);
                 setOpenMarketing(false);
                }}
               >
                <div className="flex justify-between w-full">
                 <div>
                  {m.contactPersonName} ({m.contactPersonMobile})
                 </div>
                 {field.value === m._id && <Check />}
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

      {/* ========================
                TRAVEL MULTI SELECT
            ======================== */}
      <FormField
       control={form.control}
       name="travelIds"
       render={({ field }) => (
        <FormItem>
         <FormLabel>Attendee Name *</FormLabel>

         <Popover open={openTravel} onOpenChange={setOpenTravel}>
          <PopoverTrigger asChild>
           <FormControl>
            <Button
             variant="outline"
             className="w-full justify-between"
            >
             {field.value.length > 0
              ? "Travels selected"
              : "Select travels"}
             <ChevronsUpDown className="ml-2 opacity-50" />
            </Button>
           </FormControl>
          </PopoverTrigger>

          <PopoverContent className="w-full p-0 max-h-72 overflow-y-auto">
           <Command>
            <CommandInput placeholder="Search travel..." />
            <CommandList>
             <CommandEmpty>No attendee left to assign.</CommandEmpty>

             <CommandGroup>
              {travels.map((t) => {
               const selected = field.value.includes(t._id);

               return (
                <CommandItem
                 key={t._id}
                 onSelect={() => toggleTravel(t._id)}
                >
                 <div className="flex justify-between w-full">
                  <div>
                   {t.eventRegistrationId.prefix}{" "}
                   {t.eventRegistrationId.name} (
                   {t.eventRegistrationId.mobile})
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
         {field.value.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
           {field.value.map((id) => (
            <div
             key={id}
             className="flex items-center gap-2 px-3 py-1 rounded-md bg-sky-100 text-sky-900 text-sm"
            >
             <span>{getTravelLabel(id)}</span>

             <button
              type="button"
              onClick={() => removeTravel(id)}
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
     form="assign-travel-form"
     disabled={loading}
     className="bg-sky-800 text-white hover:bg-sky-900"
    >
     {loading ? "Assigning..." : "Assign Travel"}
    </Button>
   </div>
  </div>
 );
}