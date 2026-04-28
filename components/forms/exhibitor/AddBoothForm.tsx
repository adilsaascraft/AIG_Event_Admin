'use client'

import React, { useEffect, useState } from 'react'
import { ExhibitorBoothSchema, ExhibitorBoothValues } from '@/validations/exhibitorSchema'
import { FaUserPlus } from 'react-icons/fa'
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
  stallType,
  Input,
} from '@/lib/imports'
import { getIndianFormattedDate } from '@/lib/formatIndianDate'

type AddBoothFormProps = {
  eventId: string
  defaultValues?: Partial<ExhibitorBoothValues & { _id: string }>
  onSave?: (entry: ExhibitorBoothValues & { _id: string }) => void
}

export default function AddBoothForm({ eventId, defaultValues, onSave }: AddBoothFormProps) {
  const [loading, setLoading] = useState(false)
  const [hallOptions, setHallOptions] = useState<{ value: string; label: string }[]>([])

  // Use explicit ExhibitorBoothValues generic so all RHF types line up
  const form = useForm<ExhibitorBoothValues>({
    resolver: zodResolver(ExhibitorBoothSchema),
    defaultValues: {
      booth: '',
      hall: '',
      stallType: 'Shell Scheme',
      status: 'Active',
      // use undefined instead of null for initial file value
      boothImageUpload: undefined as unknown as File,
      ...defaultValues,
    },
  })

  // Fetch halls dynamically
  useEffect(() => {
    const fetchHalls = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) throw new Error('Unauthorized! Token not found.')

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/exhibitor-halls/active`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        const result = await res.json()
        console.log('✅ Halls API result:', result)

        const formattedHalls =
          result?.data?.map((hall: any) => ({
            value: hall.hallName,
            label: hall.hallName,
          })) || []

        setHallOptions(formattedHalls)
      } catch (err: any) {
        console.error(err)
        toast.error(err?.message || 'Failed to load halls ❌')
      }
    }

    if (eventId) fetchHalls()
  }, [eventId])

  // Reset form on defaultValues change
  useEffect(() => {
    if (defaultValues) {
      // reset with the provided defaults
      form.reset({
        ...form.getValues(),
        ...defaultValues,
      } as Partial<ExhibitorBoothValues>)
    } else {
      // ensure status default
      form.reset({ ...form.getValues(), status: 'Active' } as Partial<ExhibitorBoothValues>)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues])

  // onSubmit typed with SponsorBoothValues to avoid generic mismatch
  async function onSubmit(data: ExhibitorBoothValues) {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Unauthorized! Token not found.')

      const formData = new FormData()
      formData.append('booth', data.booth)
      formData.append('status', data.status)
      formData.append('hall', data.hall)
      formData.append('stallType', data.stallType)

      // If file exists and is a File instance, append it
      if (data.boothImageUpload instanceof File) {
        formData.append('boothImageUpload', data.boothImageUpload)
      }

      // debug: log FormData entries so you can inspect what is sent
      for (const [k, v] of formData.entries()) {
        // when v is a File, logging will show File object
        // eslint-disable-next-line no-console
        console.log('FormData:', k, v)
      }

      let url = ''
      let method: 'POST' | 'PUT' = 'POST'

      if (defaultValues?._id) {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/exhibitor-booths/${defaultValues._id}`
        method = 'PUT'
      } else {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/exhibitor-booths`
        method = 'POST'
      }

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          // do NOT set Content-Type; browser will set multipart/form-data boundary
        },
        body: formData,
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result?.message || 'Server Error')

      toast(
        defaultValues?._id ? 'Booth has updated successfully!' : 'Booth has created successfully!',
        {
          description: getIndianFormattedDate(),
        }
      )

      if (onSave) onSave(result.data)
      form.reset()
    } catch (err: any) {
      console.error('❌ Error submitting booth:', err)
      toast.error(err?.message || 'Something went wrong ❌')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scroll">
        {/* Spread the RHF methods into the UI Form wrapper */}
        <Form {...form}>
          <form id="booth-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 px-3">
            {/* Booth Name */}
            <FormField
              control={form.control}
              name="booth"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Booth Name / Number *</FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} placeholder="Type booth plan name / number" icon={<FaUserPlus />} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Hall Dropdown (Dynamic) */}
            <FormField
              control={form.control}
              name="hall"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hall Name *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select hall" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {hallOptions.length > 0 ? (
                        hallOptions.map((h) => (
                          <SelectItem key={h.value} value={h.value}>
                            {h.label}
                          </SelectItem>
                        ))
                      ) : (
                        <div className="p-2 text-sm text-gray-500">No halls found</div>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Stall Type */}
            <FormField
              control={form.control}
              name="stallType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Stall Type *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select stall type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {stallType.map((s) => (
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

            {/* Status */}
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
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

            {/* PDF File Upload */}
            <FormField
              control={form.control}
              name="boothImageUpload"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Upload Floor Plan *</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          field.onChange(file)
                        } else {
                          // if cleared
                          field.onChange(undefined as unknown as File)
                        }
                      }}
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
          <Button type="button" variant="outline" className="border border-gray-400" disabled={loading}>
            Close
          </Button>
        </SheetClose>

        <Button type="submit" form="booth-form" disabled={loading} className="bg-sky-800 text-white hover:bg-sky-900">
          {loading ? (defaultValues?._id ? 'Updating...' : 'Creating...') : defaultValues?._id ? 'Update' : 'Create'}
        </Button>
      </div>
    </div>
  )
}
