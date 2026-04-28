'use client'

import React, { useEffect, useState } from 'react'
import { ExhibitorCategorySchema, ExhibitorCategoryValues } from '@/validations/exhibitorSchema'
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

type AddCategoryFormProps = {
  eventId: string
  defaultValues?: Partial<ExhibitorCategoryValues & { _id: string }>
  onSave: (entry: ExhibitorCategoryValues & { _id: string }) => void
}

export default function AddCategoryForm({ eventId, defaultValues, onSave }: AddCategoryFormProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<ExhibitorCategoryValues>({
    resolver: zodResolver(ExhibitorCategorySchema),
    defaultValues: {
      categoryName: '',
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

  async function onSubmit(data: z.infer<typeof ExhibitorCategorySchema>) {
    console.log("Submitting category data:", data)
    try {
      setLoading(true)
      const token = localStorage.getItem("token")
      if (!token) throw new Error("Unauthorized! Token not found.")

      let url = ""
      let method = ""
      let body = JSON.stringify(data)

      if (defaultValues?._id) {
        // Edit Mode
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/exhibitor-categories/${defaultValues._id}`
        method = "PUT"
      } else {
        // Add Mode
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/exhibitor-categories`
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
      if (!res.ok) throw new Error(result.message || "Failed to save category")

      toast(
        defaultValues?._id
          ? "Category has updated successfully!"
          : "Category has created successfully!",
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
            id="category-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pr-3 pl-3"
          >
            {/* Category Name */}
            <FormField
              control={form.control}
              name="categoryName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category Name *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Type category name e.g. Silver, Gold, Diamond"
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
          form="category-form"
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
