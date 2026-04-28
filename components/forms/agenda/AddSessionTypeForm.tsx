'use client'

import React, { useEffect, useState } from 'react'
import { SessionTypeSchema, SessionTypeValues } from '@/validations/agendaSchema'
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

type AddSessionTypeFormProps = {
  eventId: string
  defaultValues?: Partial<SessionTypeValues & { _id: string }>
  onSave: (entry: SessionTypeValues & { _id: string }) => void
}

export default function AddSessionTypeForm({ eventId, defaultValues, onSave }: AddSessionTypeFormProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<SessionTypeValues>({
    resolver: zodResolver(SessionTypeSchema),
    defaultValues: {
      sessionTypeName: '',
      status: 'Active',
      ...defaultValues,
    },
  })

  useEffect(() => {
    if (defaultValues) {
      form.reset(defaultValues)
    } else {
      form.reset({ ...form.getValues(), status: 'Active' })
    }
  }, [defaultValues, form])

  async function onSubmit(data: z.infer<typeof SessionTypeSchema>) {
    console.log("Submitting session type data:", data)
    try {
      setLoading(true)
      const token = localStorage.getItem("token")
      if (!token) throw new Error("Unauthorized! Token not found.")

      let url = ""
      let method = ""
      let body = JSON.stringify(data)

      if (defaultValues?._id) {
        // Edit Mode
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/agenda-session-types/${defaultValues._id}`
        method = "PUT"
      } else {
        // Add Mode
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/agenda-session-types`
        method = "POST"
        body = JSON.stringify({ ...data })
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
      if (!res.ok) throw new Error(result.message || "Failed to save session type")

      toast.success(
        defaultValues?._id
          ? "Session type has updated successfully!"
          : "Session type has created successfully!",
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
      <div className="flex-1 overflow-y-auto custom-scroll">
        <Form {...form}>
          <form
            id="session-type-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pr-3 pl-3"
          >
            {/* Session Type  Name */}
            <FormField
              control={form.control}
              name="sessionTypeName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Session Type Name *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Session type  name e.g. Keynote, workshop, pannel discussion"
                      icon={<FaUserPlus />}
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
          form="session-type-form"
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
