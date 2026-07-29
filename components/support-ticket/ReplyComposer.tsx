'use client'

import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { KeyedMutator } from 'swr'

import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useForm,
} from '@/lib/imports'
import {Textarea} from '@/components/ui/textarea'
import FileUploader from '@/components/common/FileUploader'

import {
  ReplySupportTicketSchema,
  ReplySupportTicketValues,
} from '@/validations/supportSchema'

type ReplyComposerProps = {
  ticketId: string
  mutate: KeyedMutator<any>
  disabled?: boolean
  showInternalNote?: boolean
}

export default function ReplyComposer({
  ticketId,
  mutate,
  disabled = false,
  showInternalNote = false,
}: ReplyComposerProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<ReplySupportTicketValues>({
    resolver: zodResolver(ReplySupportTicketSchema),

    defaultValues: {
      message: '',
      attachments: [],
    },
  })

  /* ============================================================
      SUBMIT REPLY
  ============================================================ */

  const onSubmit = async (values: ReplySupportTicketValues) => {
    try {
      setLoading(true)

      const token = localStorage.getItem('token')

      if (!token) {
        toast.error('Please login again.')
        return
      }

      const formData = new FormData()

      formData.append('message', values.message)

      for (const file of values.attachments ?? []) {
        formData.append('attachments', file)
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/support-ticket/${ticketId}/reply`,
        {
          method: 'POST',

          headers: {
            Authorization: `Bearer ${token}`,
          },

          body: formData,
        },
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message ?? 'Failed to send reply.')
      }

      toast.success(result.message ?? 'Reply sent successfully.')

      form.reset({
        message: '',
        attachments: [],
      })

      await mutate()
    } catch (error: any) {
      toast.error(error.message ?? 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* ============================================================
            MESSAGE
        ============================================================ */}

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reply</FormLabel>

              <FormControl>
                <Textarea
                  {...field}
                  rows={6}
                  disabled={disabled || loading}
                  placeholder="Type your reply here..."
                  className="min-h-[140px] resize-none"
                />
              </FormControl>

              <FormMessage />
            </FormItem>
          )}
        />

        {/* ============================================================
            ATTACHMENTS
        ============================================================ */}

        <FormField
          control={form.control}
          name="attachments"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Attachments</FormLabel>

              <FormControl>
                <FileUploader
                  value={field.value}
                  onChange={field.onChange}
                  multiple
                  preview
                  disabled={disabled || loading}
                  maxFiles={10}
                  maxFileSize={5}
                  accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.zip"
                />
              </FormControl>

              <FormMessage />
            </FormItem>
          )}
        />

        {/* ============================================================
            FOOTER
        ============================================================ */}

        <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t bg-background pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={() =>
              form.reset({
                message: '',
                attachments: [],
              })
            }
          >
            Reset
          </Button>

          <Button
            type="submit"
            disabled={disabled || loading || !form.formState.isValid}
          >
            {loading ? 'Sending...' : 'Send Reply'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
