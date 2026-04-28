'use client'

import React, { useState } from 'react'
import { AddSponsorSchema, AddSponsorValues } from '@/validations/sponsorSchema'
import { z } from 'zod'
import { FaUser, FaEnvelope, FaPhone, FaUserPlus, FaMap } from 'react-icons/fa'
import InputWithIcon from '@/components/InputWithIcon'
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
} from '@/lib/imports'
import { Textarea } from "@/components/ui/textarea";
import { getIndianFormattedDate } from '@/lib/formatIndianDate'



type AddSponsorFormProps = {
  eventId: string
  defaultValues?: Partial<AddSponsorValues>
  onSave: (entry: AddSponsorValues & { _id: string }) => void
}

export default function AddSponsorForm({ eventId, defaultValues, onSave }: AddSponsorFormProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<AddSponsorValues>({
    resolver: zodResolver(AddSponsorSchema),
    defaultValues: {
      sponsorName: '',
      contactPersonName: '',
      email: '',
      additionalEmail: '',
      mobile: '',
      gstNumber: '',
      companyAddress: '',
      status: 'Active',
      ...defaultValues,
    },
  })

  // ---- Submit ----
 async function onSubmit(data: z.infer<typeof AddSponsorSchema>) {
     try {
       setLoading(true);
 
       const token = localStorage.getItem("token");
 
       let res;
 
       if (defaultValues?._id) {
         res = await fetch(
           `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/sponsors/${defaultValues._id}`,
           {
             method: "PUT",
             headers: {
               "Content-Type": "application/json",
               Authorization: `Bearer ${token}`,
             },
             body: JSON.stringify(data),
           }
         );
       } else {
         res = await fetch(
           `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/sponsors`,
           {
             method: "POST",
             headers: {
               "Content-Type": "application/json",
               Authorization: `Bearer ${token}`,
             },
             body: JSON.stringify(data),
           }
         );
       }
 
       const result = await res.json();
 
       if (!res.ok)
         throw new Error(result.message || "Failed to save expense");
 
       toast.success(
         defaultValues?._id
           ? "Sponsor updated successfully!"
           : "Sposnor Added successfully!",
         {
           description: getIndianFormattedDate(),
         }
       );
 
       onSave?.(result.data);
       form.reset();
     } catch (err: any) {
       toast.error(err.message || "Something went wrong ❌");
     } finally {
       setLoading(false);
     }
   }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scroll">
        <Form {...form}>
          <form
            id="sponsor-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 p-4"
          >
            {/* Sponsor Name */}
            <FormField
              control={form.control}
              name="sponsorName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sponsor Name *</FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} placeholder="Type sponsor name" icon={<FaUserPlus />} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Contact Person Name */}
            <FormField
              control={form.control}
              name="contactPersonName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Person Name *</FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} placeholder="Type contact person name" icon={<FaUser />} />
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
                    <InputWithIcon {...field} placeholder="Type email" icon={<FaEnvelope />} />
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
                      type="text"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="Type mobile number"
                      icon={<FaPhone />}
                      onInput={(e) => {
                        const input = e.currentTarget
                        input.value = input.value.replace(/\D/g, '').slice(0, 10)
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* GST Number */}
            <FormField
              control={form.control}
              name="gstNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>GST Number *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      value={field.value?.toUpperCase() || ""}
                      onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                      maxLength={15}
                      placeholder="Enter GSTIN (e.g. 22AAAAA0000A1Z5)"
                      icon={<FaUserPlus />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="companyAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Address *</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Type company address"
                      className="min-h-[100px]"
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
                    <InputWithIcon {...field} placeholder="Type additional email" icon={<FaEnvelope />} />
                  </FormControl>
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
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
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
          form="sponsor-form"
          disabled={loading}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          {loading
            ? defaultValues?._id
              ? 'Updating...'
              : 'Creating...'
            : defaultValues?._id
              ? 'Update'
              : 'Create'}
        </Button>
      </div>
    </div>
  )
}
