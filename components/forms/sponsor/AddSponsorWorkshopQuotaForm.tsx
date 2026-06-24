'use client'

import React, { useEffect, useState } from 'react'
import {
  WorkshopQuotaSchema,
  WorkshopQuotaValues,
} from '@/validations/sponsorSchema'
import { z } from 'zod'
import { FaUserPlus } from "react-icons/fa"
import InputWithIcon from "@/components/InputWithIcon"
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
} from '@/lib/imports'
import { getIndianFormattedDate } from '@/lib/formatIndianDate'
import { DateTimePicker } from '@/components/DateTimePicker'

type SponsorType = {
  _id: string
  sponsorName: string
}

type WorkshopType = {
  _id: string
  workshopName: string
}



type AddQuotaFormProps = {
  eventId: string
  defaultValues?: Partial<WorkshopQuotaValues & { _id: string }>
  onSave: (entry: WorkshopQuotaValues & { _id: string }) => void
}

export default function AddSponsorWorkshopQuotaForm({
  eventId,
  defaultValues,
  onSave,
}: AddQuotaFormProps) {
  const [loading, setLoading] = useState(false)
  const [dropdownLoading, setDropdownLoading] = useState(true)
  const [sponsors, setSponsors] = useState<SponsorType[]>([])
  const [workshops, setWorkshops] = useState<WorkshopType[]>([])
  const [workshopLoading, setWorkshopLoading] = useState(false)

  const form = useForm<WorkshopQuotaValues>({
    resolver: zodResolver(WorkshopQuotaSchema),
    defaultValues: {
      sponsorId: '',
      sponsorName: '',
      workshopId: '',
      workshopName: '',
      quota: 1,
      startDateTime: defaultValues?.startDateTime
        ? new Date(defaultValues.startDateTime)
        : undefined,
      endDateTime: defaultValues?.endDateTime
        ? new Date(defaultValues.endDateTime)
        : undefined,
      ...defaultValues,
    },
  })

  useEffect(() => {
    const token = localStorage.getItem('token')

    async function fetchDropdowns() {
      try {
        setDropdownLoading(true)

        const [sponsorRes, workshopRes] = await Promise.all([
          fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/sponsors/active`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          ),

          fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/workshops`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          ),
        ])

        const sponsorData = await sponsorRes.json()
        const workshopData = await workshopRes.json()

        if (!sponsorRes.ok) {
          throw new Error(sponsorData.message || 'Failed to load sponsors')
        }

        if (!workshopRes.ok) {
          throw new Error(workshopData.message || 'Failed to load workshops')
        }

        setSponsors(sponsorData.data || [])
        setWorkshops(workshopData.data || [])
      } catch (err: any) {
        toast.error(err.message || 'Failed to load dropdown options')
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
      form.reset({ ...form.getValues() })
    }
  }, [defaultValues, form])

  // On Submit Function

  async function onSubmit(data: z.infer<typeof WorkshopQuotaSchema>) {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Unauthorized! Token not found.')

      const bodyData = {
        sponsorId: data.sponsorId,
        workshopId: data.workshopId,
        quota: data.quota,
        startDateTime: data.startDateTime
          ? new Date(data.startDateTime).toISOString()
          : null,
        endDateTime: data.endDateTime
          ? new Date(data.endDateTime).toISOString()
          : null,
      }

      let url = ''
      let method = ''


      if (defaultValues?._id) {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/workshop-quotas/${defaultValues._id}`
        method = 'PUT'
      } else {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/workshop-quotas`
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
          ? 'Workshop quota updated successfully!'
          : 'Workshop quota created successfully!',
        { description: getIndianFormattedDate() },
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
                            dropdownLoading
                              ? 'Loading sponsors...'
                              : 'Select Sponsor'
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

            <FormField
              control={form.control}
              name="workshopId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Workshop *</FormLabel>

                  <Select
                    onValueChange={(value) => {
                      field.onChange(value)

                      const selected = workshops.find((w) => w._id === value)

                      form.setValue(
                        'workshopName',
                        selected?.workshopName || '',
                      )
                    }}
                    value={field.value}
                    disabled={dropdownLoading}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue
                          placeholder={
                            dropdownLoading
                              ? 'Loading workshops...'
                              : 'Select Workshop'
                          }
                        />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      {workshops.map((workshop) => (
                        <SelectItem key={workshop._id} value={workshop._id}>
                          {workshop.workshopName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/*  Quota Number */}
            <FormField
              control={form.control}
              name="quota"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Workshop Quota *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      type="number"
                      value={field.value ?? ''}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === '' ? 0 : Number(e.target.value),
                        )
                      }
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
                      disabled={false}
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
                      disabled={false}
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
