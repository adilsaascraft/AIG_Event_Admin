'use client'

import React, { useState, useEffect } from 'react'
import { useFormDraftStore } from '@/stores/useFormDraftStore'
import { NoteFormSchema, NoteFormValues } from '@/validations/accountingSchema'
import { z } from 'zod'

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
  SheetClose,
  toast,
} from '@/lib/imports'

import { Textarea } from '@/components/ui/textarea' // adjust path if needed
import { getIndianFormattedDate } from '@/lib/formatIndianDate'
import RichTextEditor from '@/components/RichTextEditor'

type NoteFormProps = {
  defaultValues?: Partial<NoteFormValues>
  onSave: (entry: NoteFormValues & { _id: string }) => void
}

export default function AddExpenseNoteForm({
  defaultValues,
  onSave,
}: NoteFormProps) {
  const [loading, setLoading] = useState(false)

  const DRAFT_KEY = 'note-form'
  const { drafts, setDraft, clearDraft } = useFormDraftStore()
  const draft = drafts[DRAFT_KEY]

  const form = useForm<NoteFormValues>({
    resolver: zodResolver(NoteFormSchema),
    defaultValues: defaultValues ||
      draft || {
        termAndCondition: '',
        note: '',
        bankDetail: '',
      },
  })

  // Draft persist
  useEffect(() => {
    if (defaultValues?._id) return

    const subscription = form.watch((values) => {
      setDraft(DRAFT_KEY, values)
    })

    return () => subscription.unsubscribe()
  }, [form.watch, defaultValues?._id])

  useEffect(() => {
    if (defaultValues) {
      form.reset(defaultValues)
    }
  }, [defaultValues, form])

  async function onSubmit(data: z.infer<typeof NoteFormSchema>) {
    try {
      setLoading(true)

      const token = localStorage.getItem('token')

      let res
      if (defaultValues?._id) {
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/note`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(data),
          },
        )
      } else {
        res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/note`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(data),
          },
        )
      }

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || 'Failed to save')

      toast.success(
        defaultValues?._id
          ? 'Updated successfully!'
          : 'Created successfully!',
        {
          description: getIndianFormattedDate(),
        }
      )

      onSave?.(result.data)
      form.reset()
      clearDraft(DRAFT_KEY)
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong ❌')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scroll mb-20">
        <Form {...form}>
          <form
            id="note-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pr-3 pl-3"
          >

            {/* Terms & Conditions */}
           <FormField
                         control={form.control}
                         name="termAndCondition"
                         render={({ field }) => (
                           <FormItem>
                             <FormLabel>Term and Condition</FormLabel>
                             <FormControl>
                               <RichTextEditor
                                 value={field.value || ''}
                                 onChange={field.onChange}
                                 placeholder="Write something..."
                               />
                             </FormControl>
                             <FormMessage />
                           </FormItem>
                         )}
                       />

            {/* Note */}
            <FormField
                          control={form.control}
                          name="note"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Note</FormLabel>
                              <FormControl>
                                <RichTextEditor
                                  value={field.value || ''}
                                  onChange={field.onChange}
                                  placeholder="Write something..."
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

            {/* Bank Detail */}
            <FormField
                          control={form.control}
                          name="bankDetail"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Bank Detail</FormLabel>
                              <FormControl>
                                <RichTextEditor
                                  value={field.value || ''}
                                  onChange={field.onChange}
                                  placeholder="Write something..."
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
            disabled={loading}
          >
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="note-form"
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