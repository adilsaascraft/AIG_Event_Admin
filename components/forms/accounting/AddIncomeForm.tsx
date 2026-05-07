"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import {
 IncomeSchema,
 IncomeValues,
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
import { Textarea } from "@/components/ui/textarea";

type Sponsor = {
 _id: string;
 sponsorName: string;
};

type Props = {
 defaultValues?: Partial<IncomeValues & { _id: string }>;
 onSave: (data: any) => void;
};

export default function AddIncomeForm({
 defaultValues,
 onSave,
}: Props) {
 const { eventId } = useParams();
 const [loading, setLoading] = useState(false);
 const [sponsors, setSponsors] = useState<Sponsor[]>([]);
 const [dropdownLoading, setDropdownLoading] = useState(true);

 // ================= FORM =================
 const form = useForm<IncomeValues >({
  resolver: zodResolver(IncomeSchema),
  defaultValues: {
   sponsorId: "",
   purposedAmount: undefined,
   receivedAmount: undefined,
   dateTime: defaultValues?.dateTime
      ? new Date(defaultValues.dateTime)
      : undefined,
   note: "",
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
 async function onSubmit(data: IncomeValues) {
  try {
   setLoading(true);

   const token = localStorage.getItem("token");

   const payload = {
    sponsorId: data.sponsorId || undefined,
    purposedAmount: data.purposedAmount,
    receivedAmount: data.receivedAmount,
    dateTime: data.dateTime,
    note: data.note,
   };

   let res;

   if (defaultValues?._id) {
    res = await fetch(
     `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/income/${defaultValues._id}`,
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
     `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/income`,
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
     : "Income Added successfully!",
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
      id="income-form"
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
       name="purposedAmount"
       render={({ field }) => (
        <FormItem>
         <FormLabel>Purposed Amount *</FormLabel>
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

      {/* Amount */}
      <FormField
       control={form.control}
       name="receivedAmount"
       render={({ field }) => (
        <FormItem>
         <FormLabel>Received Amount*</FormLabel>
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

      {/* UTR */}
      <FormField
       control={form.control}
       name="note"
       render={({ field }) => (
        <FormItem>
         <FormLabel>Note *</FormLabel>
         <FormControl>
          <Textarea
           {...field}
           placeholder="Enter note for income"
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

   {/* FOOTER */}
   <div className="sticky bottom-0 border-t px-6 py-4 flex justify-between">
    <SheetClose asChild>
     <Button variant="outline" disabled={loading}>
      Close
     </Button>
    </SheetClose>

    <Button
     type="submit"
     form="income-form"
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