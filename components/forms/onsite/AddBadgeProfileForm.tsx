'use client'

import React, { useEffect, useState } from 'react'

import useSWR from 'swr'

import { FaEnvelope, FaPhone, FaUser } from 'react-icons/fa'

import {
  BadgeProfileFormSchema,
  BadgeProfileFormValues,
} from '@/validations/onsiteSchema'

import { fetcher } from '@/lib/fetcher'

import { prefix } from '@/lib/constants'

import { getIndianFormattedDate } from '@/lib/formatIndianDate'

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
} from '@/lib/imports'

type AddBadgeProfileFormProps = {
  eventId: string
  defaultValues?: Partial<BadgeProfileFormValues> & {
    _id?: string
  }

  onSave: (
    entry: BadgeProfileFormValues & {
      _id: string
    },
  ) => void
}

export default function AddBadgeProfileForm({
  eventId,
  defaultValues,

  onSave,
}: AddBadgeProfileFormProps) {
  const [loading, setLoading] = useState(false)

  /* =====================================================
     EDIT MODE
  ===================================================== */

  const isEdit = Boolean(defaultValues?._id)

  /* =====================================================
     CARD PROFILES
  ===================================================== */

  const { data: cardProfilesData, isLoading: cardProfilesLoading } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/card-profiles/active`,
    fetcher,
  )

  const cardProfiles = cardProfilesData?.data || []

  /* =====================================================
     FORM
  ===================================================== */

  const form = useForm<BadgeProfileFormValues>({
    resolver: zodResolver(BadgeProfileFormSchema),

    defaultValues: {
      prefix: defaultValues?.prefix || 'Dr',

      name: defaultValues?.name || '',

      gender: defaultValues?.gender || '',

      cardProfileId:
        defaultValues?.cardProfileId || defaultValues?.badgeProfileId || '',

      email: defaultValues?.email || '',

      mobile: defaultValues?.mobile || '',
    },
  })

  /* =====================================================
     RESET ON EDIT CHANGE
  ===================================================== */

  useEffect(() => {
    form.reset({
      prefix: defaultValues?.prefix || 'Dr',

      name: defaultValues?.name || '',

      gender: defaultValues?.gender || '',

      cardProfileId:
        defaultValues?.cardProfileId || defaultValues?.badgeProfileId || '',

      email: defaultValues?.email || '',

      mobile: defaultValues?.mobile || '',
    })
  }, [defaultValues, form])

  /* =====================================================
     SUBMIT
  ===================================================== */

  async function onSubmit(data: BadgeProfileFormValues) {
    try {
      setLoading(true)

      const token = localStorage.getItem('token')

      /* =====================================================
         API CONFIG
      ===================================================== */

      const method = isEdit ? 'PUT' : 'POST'

      const url = isEdit
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/onsite/badges/${defaultValues?._id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/onsite/badge-profiles`

      /* =====================================================
         API CALL
      ===================================================== */

      const res = await fetch(url, {
        method,

        headers: {
          'Content-Type': 'application/json',

          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify(data),
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(
          result.message || `Failed to ${isEdit ? 'update' : 'create'} badge`,
        )
      }

      /* =====================================================
         SUCCESS
      ===================================================== */

      toast.success(
        isEdit ? 'Badge updated successfully!' : 'Badge created successfully!',
        {
          description: getIndianFormattedDate(),
        },
      )

      onSave?.(result.data)

      /* =====================================================
         RESET ONLY ON CREATE
      ===================================================== */

      if (!isEdit) {
        form.reset({
          prefix: 'Dr',

          name: '',

          gender: '',

          cardProfileId: '',

          email: '',

          mobile: '',
        })
      }
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong ❌')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-screen flex-col">
      <div className="custom-scrollbar mb-20 flex-1 overflow-y-auto">
        <Form {...form}>
          <form
            id="badge-profile-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 p-4"
          >
            {/* PREFIX */}

            <FormField
              control={form.control}
              name="prefix"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prefix *</FormLabel>

                  <Select
                    onValueChange={field.onChange}
                    value={field.value || 'Dr'}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select prefix" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      {prefix.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* NAME */}

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Attendee Name *</FormLabel>

                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Enter attendee name"
                      icon={<FaUser />}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* EMAIL */}

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email *</FormLabel>

                  <FormControl>
                    <InputWithIcon
                      {...field}
                      type="email"
                      placeholder="Enter email address"
                      icon={<FaEnvelope />}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* MOBILE */}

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
                      placeholder="Enter mobile number"
                      icon={<FaPhone />}
                      onInput={(e) => {
                        const input = e.currentTarget

                        input.value = input.value
                          .replace(/\\D/g, '')
                          .slice(0, 10)

                        field.onChange(input.value)
                      }}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* GENDER */}

            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender *</FormLabel>

                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>

                      <SelectItem value="Female">Female</SelectItem>

                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* CARD PROFILE */}

            <FormField
              control={form.control}
              name="cardProfileId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Badge Profile *</FormLabel>

                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={cardProfilesLoading}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select badge profile" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      {cardProfiles.map((profile: any) => (
                        <SelectItem key={profile._id} value={profile._id}>
                          {profile.CardProfileName}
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

      {/* =====================================================
         FOOTER
      ===================================================== */}

      <div className="sticky bottom-0 left-0 right-0 flex justify-between border-t bg-white px-6 py-4">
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
          form="badge-profile-form"
          disabled={loading}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          {loading
            ? isEdit
              ? 'Updating...'
              : 'Creating...'
            : isEdit
              ? 'Update'
              : 'Create'}
        </Button>
      </div>
    </div>
  )
}
