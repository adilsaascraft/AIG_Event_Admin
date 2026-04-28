'use client'

import React, { useEffect, useState } from 'react'
import { WorkshopSchema } from '@/validations/registrationSchema'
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
  Label,
  Switch,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  CustomDatePicker,
  CustomTimePicker,
} from '@/lib/imports'
import {
  Button,
  SheetClose,
  toast,
  status,
} from '@/lib/imports'
import { getIndianFormattedDate } from '@/lib/formatIndianDate'
import { NewCustomDatePicker } from '@/components/NewCustomDatePicker';

// New Custom Date Helper
const toDate = (str: string) => {
  const [d, m, y] = str.split("/").map(Number)
  return new Date(y, m - 1, d)
}


type AddWorkshopFormProps = {
  eventId: string
  defaultValues?: Partial<z.infer<typeof WorkshopSchema> & { _id: string }>
  onSave: (entry: z.infer<typeof WorkshopSchema> & { _id: string }) => void
}

export default function AddWorkshopForm({
  eventId,
  defaultValues,
  onSave,
}: AddWorkshopFormProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<z.infer<typeof WorkshopSchema>>({
    resolver: zodResolver(WorkshopSchema) as unknown as any,
    defaultValues: {
      _id: undefined,
      workshopName: '',
      workshopCategory: '',
      hallName: '',
      workshopRegistrationType: 'Paid',
      amount: undefined,
      maxRegAllowed: undefined,
      startDate: '',
      startTime: '',
      endDate: '',
      endTime: '',
      isEventRegistrationRequired: false,
      ...defaultValues,
    },
  })


  // New Custom date picker 
    
      const { watch, setValue } = form
    
      const startDate = watch("startDate")
      const endDate = watch("endDate")
    
      // AUTO FIX END DATE
      useEffect(() => {
        if (!startDate || !endDate) return
    
        const s = toDate(startDate)
        const e = toDate(endDate)
    
        if (e <= s) {
          const newEnd = new Date(s)
          newEnd.setDate(newEnd.getDate() + 1)
    
          const formatted = `${String(newEnd.getDate()).padStart(2, "0")}/${String(
            newEnd.getMonth() + 1
          ).padStart(2, "0")}/${newEnd.getFullYear()}`
    
          setValue("endDate", formatted)
        }
      }, [startDate])

  // Add this near the top with your imports
const [categories, setCategories] = useState<
  { _id: string; workshopCategoryName: string }[]
>([])

// ✅ Fetch workshop categories dynamically
useEffect(() => {
  async function fetchCategories() {
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Unauthorized! Token not found.')

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/workshop-categories/active`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || 'Failed to load categories')

      setCategories(result.data || [])
    } catch (err: any) {
      console.error('Error fetching categories:', err.message)
      toast.error(err.message || 'Failed to fetch workshop categories ❌')
    }
  }

  if (eventId) fetchCategories()
}, [eventId])


  const workshopRegistrationType = form.watch('workshopRegistrationType')

  // ✅ Auto-clear amount when switched to "Free"
  useEffect(() => {
    if (workshopRegistrationType === 'Free') {
      form.setValue('amount', 0)
    }
  }, [workshopRegistrationType, form])

  // ✅ Prefill form when editing
  useEffect(() => {
    if (defaultValues) {
      form.reset({
        ...defaultValues,
        startDate: defaultValues.startDate || '',
        startTime: defaultValues.startTime || '',
        endDate: defaultValues.endDate || '',
        endTime: defaultValues.endTime || '',
        status: 'Active',
        workshopRegistrationType: defaultValues.workshopRegistrationType || 'Paid',
      })
    } else {
      form.reset({ ...form.getValues() })
    }
  }, [defaultValues, form])

  // ✅ Handle submit
  async function onSubmit(data: z.infer<typeof WorkshopSchema>) {
    try {
      setLoading(true)
      const token = localStorage.getItem("token")
      if (!token) throw new Error("Unauthorized! Token not found.")

      const body = JSON.stringify({
        ...data,
        startDate: data.startDate,
        endDate: data.endDate,
      })

      const url = defaultValues?._id
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/workshops/${defaultValues._id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/workshops`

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
      if (!res.ok) throw new Error(result.message || "Failed to save workshop")

      toast.success(
        defaultValues?._id
          ? "Workshop updated successfully!"
          : "Workshop created successfully!",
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

  return (
    <div className="flex flex-col h-full max-h-screen">
      <div className="flex-1 overflow-y-auto p-3 space-y-4 mb-24">
        <Form {...form}>
          <form
            id="workshop-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pr-3 pl-3"
          >
            {/* Workshop Name */}
            <FormField
              control={form.control}
              name="workshopName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Workshop Name *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Type workshop name e.g. Medical Students Training"
                      icon={<FaUserPlus />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Workshop Category */}
          <FormField
            control={form.control}
            name="workshopCategory"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Workshop Category *</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger className="w-full p-3">
                      <SelectValue placeholder="Select workshop category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.length > 0 ? (
                      categories.map((cat) => (
                        <SelectItem key={cat._id} value={cat.workshopCategoryName}>
                          {cat.workshopCategoryName}
                        </SelectItem>
                      ))
                    ) : (
                      <div className="px-2 py-2 text-gray-500 text-sm">
                        No categories found
                      </div>
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />


            {/* Hall Name */}
            <FormField
              control={form.control}
              name="hallName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Venue Name *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Type Venue name e.g. Auditorium"
                      icon={<FaUserPlus />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Workshop Registration Type */}
            <FormField
              control={form.control}
              name="workshopRegistrationType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Workshop Registration Type *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value || 'Paid'}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select registration type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Paid">Paid</SelectItem>
                      <SelectItem value="Free">Free</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* ✅ Amount — only visible when Paid */}
            {workshopRegistrationType === 'Paid' && (
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Workshop Amount *</FormLabel>
                    <FormControl>
                      <InputWithIcon
                        {...field}
                        type="number"
                        placeholder="Type registration amount, e.g. 1000"
                        icon={<FaUserPlus />}
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}


            {/* Maximum Registration Allowed */}
            <FormField
              control={form.control}
              name="maxRegAllowed"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Maximum Registration Allowed *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      type="number"
                      placeholder="Max attendee allowed, e.g. 50"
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
                          name="startDate"
                          render={() => (
                            <FormItem>
                              <FormLabel>Start Date</FormLabel>
                              <NewCustomDatePicker name="startDate" />
                              <FormMessage />
                            </FormItem>
                          )}
                        />

              
                <CustomTimePicker name="startTime" label="Start Time *" />
            
            
                        <FormField
                          control={form.control}
                          name="endDate"
                          render={() => (
                            <FormItem>
                              <FormLabel>End Date</FormLabel>
                              <NewCustomDatePicker name="endDate" />
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                <CustomTimePicker name="endTime" label="End Time *" />
              

        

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

            {/* Switch */}
            <div className="flex items-center space-x-2 pt-4">
              <Label htmlFor="workshop-req">Event Registration Required *</Label>
              <Switch
                id="workshop-req"
                checked={form.watch('isEventRegistrationRequired')}
                onCheckedChange={(checked) =>
                  form.setValue('isEventRegistrationRequired', checked)
                }
              />
            </div>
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
          form="workshop-form"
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
