'use client'

import React, { useEffect, useState } from 'react'
import { RegistrationQuotaSchema, RegistrationQuotaValues } from '@/validations/sponsorSchema'
import { z } from 'zod'
import { format } from 'date-fns'
import { FaUserPlus } from "react-icons/fa"
import { Calendar } from "@/components/ui/calendar"
import { CalendarIcon} from 'lucide-react'
import InputWithIcon from "@/components/InputWithIcon"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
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
import { getIndianFormattedDate } from '@/lib/formatIndianDate'
import { DateTimePicker } from '@/components/DateTimePicker'

type SponsorType = {
  _id: string
  sponsorName: string
}

type AddQuotaFormProps = {
  eventId: string
  defaultValues?: Partial<RegistrationQuotaValues & { _id: string }>
  onSave: (entry: RegistrationQuotaValues & { _id: string }) => void
}

export default function AddSponsorAccomodationQuotaForm({
  eventId,
  defaultValues,
  onSave,
}: AddQuotaFormProps) {
  const [loading, setLoading] = useState(false)
  const [dropdownLoading, setDropdownLoading] = useState(true)
  const [sponsors, setSponsors] = useState<SponsorType[]>([])

  const form = useForm<RegistrationQuotaValues>({
    resolver: zodResolver(RegistrationQuotaSchema),
    defaultValues: {
      sponsorId: '',
      sponsorName: '',
      quota: '',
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

 

  // ---- fetch sponsors ----
  useEffect(() => {
    const token = localStorage.getItem('token')

    async function fetchDropdowns() {
      try {
        setDropdownLoading(true)
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/sponsors/active`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        )
        const sponsorData = await res.json()
        if (!res.ok) throw new Error(sponsorData.message || 'Failed to load sponsors')
        setSponsors(sponsorData.data || [])
      } catch (err: any) {
        toast.error(err.message || 'Failed to load dropdown options ❌')
      } finally {
        setDropdownLoading(false)
      }
    }

    fetchDropdowns()
  }, [eventId])

  useEffect(() => {
    if (defaultValues) {
      form.reset(defaultValues)
    } else {
      form.reset({ ...form.getValues(), status: 'Active' })
    }
  }, [defaultValues, form])

   // On Submit Function 
  
    async function onSubmit(data: z.infer<typeof RegistrationQuotaSchema>) {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Unauthorized! Token not found.')
  
      const bodyData = {
        sponsorId: data.sponsorId,
        quota: Number(data.quota),
        status: data.status,
        startDateTime: data.startDateTime ? new Date(data.startDateTime).toISOString() : null,
        endDateTime: data.endDateTime ? new Date(data.endDateTime).toISOString() : null,
      }
  
      let url = ''
      let method = ''
  
      if (defaultValues?._id) {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/quotas/${defaultValues._id}`
        method = 'PUT'
      } else {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/quotas`
        method = 'POST'
      }
  
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(bodyData),
      })
  
      const result = await res.json()
      if (!res.ok) throw new Error(result.message || 'Failed to save quota')
  
      toast.success(
        defaultValues?._id
          ? 'Quota updated successfully!'
          : 'Quota created successfully!',
        { description: getIndianFormattedDate() }
      )
  
      onSave?.(result.data)
      form.reset()
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong ❌')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scroll">
        <Form {...form}>
          <form
            id="quota-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pr-3 pl-3"
          >
            {/* Sponsor dropdown */}
            <FormField
              control={form.control}
              name="sponsorId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sponsor Name *</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value)
                      const selected = sponsors.find((s) => s._id === value)
                      form.setValue('sponsorName', selected?.sponsorName || '')
                    }}
                    defaultValue={field.value}
                    disabled={dropdownLoading}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue
                          placeholder={
                            dropdownLoading ? 'Loading sponsors...' : 'Select Sponsor'
                          }
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {sponsors.map((b) => (
                        <SelectItem key={b._id} value={b._id}>
                          {b.sponsorName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Sponsor Quota Number */}
            <FormField
              control={form.control}
              name="quota"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Registration Quota *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Enter registraion quota number e.g. 20, 40, 50"
                      icon={<FaUserPlus />}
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
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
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
          form="quota-form"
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
