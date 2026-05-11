'use client'

import React, { useEffect, useState } from 'react'
import { BanquetSchema } from '@/validations/registrationSchema'
import { z } from 'zod'
import { FaUserPlus } from "react-icons/fa";
import InputWithIcon from "@/components/InputWithIcon";

import {
  zodResolver,
  useForm,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/lib/imports'
import {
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
import { getIndianFormattedDate } from '@/lib/formatIndianDate';
import { DateTimePicker } from '@/components/DateTimePicker';

type AddBanquetFormProps = {
  eventId: string
  defaultValues?: Partial<z.infer<typeof BanquetSchema> & { _id: string }>
  onSave: (entry: z.infer<typeof BanquetSchema> & { _id: string }) => void
}

export default function AddBanquetSlabForm({ eventId, defaultValues, onSave }: AddBanquetFormProps) {
  const [loading, setLoading] = useState(false)


  const form = useForm<z.infer<typeof BanquetSchema>>({
    resolver: zodResolver(BanquetSchema) as unknown as any,
    defaultValues: {
      banquetslabName: '',
      amount: undefined,
      startDateTime: defaultValues?.startDateTime
        ? new Date(defaultValues.startDateTime)
        : undefined,

      endDateTime: defaultValues?.endDateTime
        ? new Date(defaultValues.endDateTime)
        : undefined,
      status: 'Active',
      ...defaultValues,
    },
  })


  async function onSubmit(data: z.infer<typeof BanquetSchema>) {
    try {
      setLoading(true)
      const token = localStorage.getItem("token")
      if (!token) throw new Error("Unauthorized! Token not found.")

      let url = ""
      let method = ""
      const body = JSON.stringify({
        ...data
      })

      if (defaultValues?._id) {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/banquets/${defaultValues._id}`
        method = "PUT"
      } else {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/banquets`
        method = "POST"
      }

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body,
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || "Failed to save banquet slab")

      toast.success(
        defaultValues?._id
          ? "Banquet slab updated successfully!"
          : "Banquet slab created successfully!",
        {
          description: getIndianFormattedDate(),
        }
      )

      onSave?.(result.data)
      form.reset()
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scroll mb-24">
        <Form {...form}>
          <form
            id="banquet-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pr-3 pl-3"
          >
            {/* Banquet Slab Name */}
            <FormField
              control={form.control}
              name="banquetslabName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Banquet Slab Name *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Type banquet slab name e.g. Premimum hall with food"
                      icon={<FaUserPlus />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Amount */}
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Banquet Slab Amount *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      type="number"
                      placeholder="Type banquet slab amount, e.g. 2400"
                      icon={<FaUserPlus />}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />


            {/* Start & End Dates */}
                        <FormField
                          control={form.control}
                          name="startDateTime"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Start Date & Time *</FormLabel>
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
                          name="endDateTime"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>End Date & Time *</FormLabel>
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

            {/* Status */}
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select status type" />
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
      <div className="sticky bottom-0 left-0 right-0 border-t px-6 py-4 flex justify-between">
        <SheetClose asChild>
          <Button type="button" variant="outline" className="border border-gray-400" disabled={loading}>
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="banquet-form"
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
  )
}
