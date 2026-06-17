'use client'

import React, { useEffect, useState } from 'react'
import { z } from 'zod'
import { FaUserPlus } from 'react-icons/fa'

import { ScanTypeSchema, ScanTypeValues } from '@/validations/onsiteSchema'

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

import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'

import { getIndianFormattedDate } from '@/lib/formatIndianDate'
import { scanMode } from '@/lib/constants'
import { DateTimePicker } from '@/components/DateTimePicker'

type AddScanTypeFormProps = {
  eventId: string
  defaultValues?: Partial<ScanTypeValues & { _id: string }>
  onSave: (entry: ScanTypeValues & { _id: string }) => void
}

export default function AddScanTypeForm({
  eventId,
  defaultValues,
  onSave,
}: AddScanTypeFormProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<ScanTypeValues>({
    resolver: zodResolver(ScanTypeSchema),

    defaultValues: {
      scanType: '',
      scanCode: '',
      description: '',
      scanMode: 'single',
      allowReEntry: false,
      scanStartTime: defaultValues?.scanStartTime
        ? new Date(defaultValues.scanStartTime)
        : undefined,
      scanEndTime: defaultValues?.scanEndTime
        ? new Date(defaultValues.scanEndTime)
        : undefined,
      status: 'Active',
      ...defaultValues,
    },
  })

  useEffect(() => {
    if (defaultValues) {
      form.reset(defaultValues)
    }
  }, [defaultValues])

  async function onSubmit(data: z.infer<typeof ScanTypeSchema>) {
    try {
      setLoading(true)

      const token = localStorage.getItem('token')

      if (!token) {
        throw new Error('Unauthorized! Token not found.')
      }

      let url = ''
      let method = ''

      if (defaultValues?._id) {
        // UPDATE
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/scan-types/${defaultValues._id}`

        method = 'PUT'
      } else {
        // CREATE
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/scan-types`

        method = 'POST'
      }

      const payload = {
        ...data,

        scanCode: data.scanCode.toUpperCase(),

        scanStartTime: data.scanStartTime || null,

        scanEndTime: data.scanEndTime || null,
      }

      const res = await fetch(url, {
        method,

        headers: {
          'Content-Type': 'application/json',

          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify(payload),
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.message || 'Failed to save scan type')
      }

      toast(
        defaultValues?._id
          ? 'Scan Type updated successfully!'
          : 'Scan Type created successfully!',
        {
          description: getIndianFormattedDate(),
        },
      )

      onSave?.(result.data)

      form.reset({
        scanType: '',
        scanCode: '',
        description: '',
        scanMode: 'single',
        allowReEntry: false,
        scanStartTime: defaultValues?.scanStartTime
          ? new Date(defaultValues.scanStartTime)
          : undefined,
        scanEndTime: defaultValues?.scanEndTime
          ? new Date(defaultValues.scanEndTime)
          : undefined,
        status: 'Active',
      })
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong ❌')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen">
      {/* BODY */}
      <div className="flex-1 overflow-y-auto custom-scroll">
        <Form {...form}>
          <form
            id="scan-type-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5 p-4"
          >
            {/* Scan Type */}
            <FormField
              control={form.control}
              name="scanType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Scan Category *</FormLabel>

                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Lunch Access, Dinner Entry, Kit Bag"
                      icon={<FaUserPlus />}
                      onChange={(e) => {
                        field.onChange(e)

                        // AUTO GENERATE SCAN CODE
                        const generated = e.target.value
                          .toUpperCase()
                          .replace(/\s+/g, '_')

                        form.setValue('scanCode', generated)
                      }}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Scan Code */}
            <FormField
              control={form.control}
              name="scanCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Scan Code *</FormLabel>

                  <FormControl>
                    <Input
                      {...field}
                      placeholder="LUNCH_ACCESS"
                      className="uppercase"
                      onChange={(e) =>
                        field.onChange(e.target.value.toUpperCase())
                      }
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>

                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Enter scan description"
                      rows={4}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Scan Mode */}
            <FormField
              control={form.control}
              name="scanMode"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Scan Mode *</FormLabel>

                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select scan mode" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      {scanMode.map((s) => (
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

            {/* Allow Re Entry */}
            <FormField
              control={form.control}
              name="allowReEntry"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-xl border p-4">
                  <div className="space-y-1">
                    <FormLabel>Allow Re-Entry</FormLabel>

                    <p className="text-sm text-muted-foreground">
                      User can be scanned multiple times
                    </p>
                  </div>

                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Scan Start Time */}
            <FormField
              control={form.control}
              name="scanStartTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Scan Start Time *</FormLabel>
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

            {/* Scan End Time */}
            <FormField
              control={form.control}
              name="scanEndTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Scan End Time *</FormLabel>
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

                  <Select value={field.value} onValueChange={field.onChange}>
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

      {/* FOOTER */}
      <div className="sticky bottom-0 left-0 right-0 border-t bg-background px-6 py-4 flex justify-between">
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
          form="scan-type-form"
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
