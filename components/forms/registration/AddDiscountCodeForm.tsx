'use client'
import { useWatch } from "react-hook-form";
import React, { useEffect, useState } from 'react'
import { DiscountCodeSchema } from '@/validations/registrationSchema'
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
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  CustomDatePicker,
  CustomTimePicker,
  Input,
} from '@/lib/imports'
import {
  Button,
  SheetClose,
  toast,
} from '@/lib/imports'
import { getIndianFormattedDate } from '@/lib/formatIndianDate'
import { IndianRupee, Percent } from 'lucide-react';
import { DateTimePicker } from "@/components/DateTimePicker";


type AddDiscountCodeFormProps = {
  eventId: string
  defaultValues?: Partial<z.infer<typeof DiscountCodeSchema> & { _id: string }>
  onSave: (entry: z.infer<typeof DiscountCodeSchema> & { _id: string }) => void
}

export default function AddDiscountCodeForm({
  eventId,
  defaultValues,
  onSave,
}: AddDiscountCodeFormProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<z.infer<typeof DiscountCodeSchema>>({
    resolver: zodResolver(DiscountCodeSchema) as unknown as any,
    defaultValues: {
      _id: undefined,
      codeName: '',
      discount: undefined,
      redemptionLimit: undefined,
       startDateTime: defaultValues?.startDateTime
          ? new Date(defaultValues.startDateTime)
          : undefined,

        endDateTime: defaultValues?.endDateTime
          ? new Date(defaultValues.endDateTime)
          : undefined,
      ...defaultValues,
    },
  })

  // ✅ Prefill form when editing
  useEffect(() => {
    if (defaultValues) {
      form.reset({
        ...defaultValues,
         startDateTime: defaultValues?.startDateTime
          ? new Date(defaultValues.startDateTime)
          : undefined,

        endDateTime: defaultValues?.endDateTime
          ? new Date(defaultValues.endDateTime)
          : undefined,
      })
    } else {
      form.reset({ ...form.getValues() })
    }
  }, [defaultValues, form])

  // ✅ Handle submit
  async function onSubmit(data: z.infer<typeof DiscountCodeSchema>) {
    try {
      setLoading(true)
      const token = localStorage.getItem("token")
      if (!token) throw new Error("Unauthorized! Token not found.")

      const body = JSON.stringify({
        ...data,
      })

      const url = defaultValues?._id
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/discount-codes/${defaultValues._id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/discount-codes`

      const method = defaultValues?._id ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body,
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || "Failed to save discount code.")

      toast.success(
        defaultValues?._id
          ? "Discount code updated successfully!"
          : "Discount code created successfully!",
        { description: getIndianFormattedDate() }
      )

      onSave?.(result.data)
      form.reset()
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌")
    } finally {
      setLoading(false)
    }
  }


   // 👇 Watch the selected discount type dynamically
  const discountType = useWatch({
    control: form.control,
    name: "discountType",
  });

  // 👇 Conditional placeholder logic
  const placeholder =
    discountType === "Percentage"
      ? "e.g, 20, 30 , 50"
      : discountType === "Fixed"
      ? "e.g, 200, 500, 700"
      : "Enter discount";

  return (
    <div className="flex flex-col h-full max-h-screen">
      <div className="flex-1 overflow-y-auto p-3 space-y-4 mb-24">
        <Form {...form}>
          <form
            id="discount-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pr-3 pl-3"
          >
        {/* Code Name */}
      <FormField
        control={form.control}
        name="codeName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Discount Code Name *</FormLabel>
            <FormControl>
              <InputWithIcon
                {...field}
                value={field.value?.toUpperCase().replace(/\s/g, "") || ""}
                onChange={(e) => {
                  const formatted = e.target.value
                    .toUpperCase()       // force uppercase
                    .replace(/\s/g, "")  // remove all spaces
                    .slice(0, 20);       // limit to 20 chars
                  field.onChange(formatted);
                }}
                placeholder="Type code name (e.g. EARLYBIRD20)"
                icon={<FaUserPlus />}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />


       {/*Discount*/}     
            
       <div className="w-full">
      <FormLabel className="font-medium">
        Discount *
      </FormLabel>

      <div className="mt-1 flex w-full">
        {/* Dropdown (left) */}
        <div className="w-[50%]">
          <FormField
            control={form.control}
            name="discountType"
            render={({ field }) => (
              <FormItem className="m-0">
                <FormControl>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="w-full p-3">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Percentage" className="flex items-center gap-2">
                        <Percent className="w-4 h-4" /> Percentage
                      </SelectItem>
                      <SelectItem value="Fixed" className="flex items-center gap-2">
                        <IndianRupee className="w-4 h-4" /> Fixed
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Input (right) */}
        <div className="w-full">
          <FormField
            control={form.control}
            name="discount"
            render={({ field }) => (
              <FormItem className="m-0">
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    placeholder={placeholder}
                    onChange={(e) => field.onChange(Number(e.target.value?.slice(0, 4)))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>
    </div>

            {/* Maximum redemption limit */}
            <FormField
              control={form.control}
              name="redemptionLimit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Maximum Redemption Limit *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      type="number"
                      placeholder="Max redemption limit, e.g. 50"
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

          </form>
        </Form>
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 left-0 right-0 border-t px-6 py-4 flex justify-between bg-white">
        <SheetClose asChild>
          <Button
            type="button"
            variant="outline"
            className="border border-gray-400"
            disabled={loading}
          >
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="discount-form"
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
