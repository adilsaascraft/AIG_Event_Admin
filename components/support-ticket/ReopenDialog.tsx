'use client'

import { useEffect, useState } from 'react'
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
import {Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle} from '@/components/ui/dialog'


import {
  ReopenSupportTicketSchema,
  ReopenSupportTicketValues,
} from '@/validations/supportSchema'

type ReopenDialogProps = {
  ticketId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  mutate: KeyedMutator<any>
}

export default function ReopenDialog({
  ticketId,
  open,
  onOpenChange,
  mutate,
}: ReopenDialogProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<ReopenSupportTicketValues>({
    resolver: zodResolver(ReopenSupportTicketSchema),

    defaultValues: {
      reason: '',
    },
  })

  useEffect(() => {
    if (!open) {
      form.reset({
        reason: '',
      })
    }
  }, [open, form])

  /* ============================================================
      REOPEN TICKET
  ============================================================ */

  const onSubmit = async (values: ReopenSupportTicketValues) => {
    try {
      setLoading(true)

      const token = localStorage.getItem('token')

      if (!token) {
        toast.error('Please login again.')
        return
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/support-ticket/${ticketId}/reopen`,
        {
          method: 'PATCH',

          headers: {
            'Content-Type': 'application/json',

            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            reason: values.reason,
          }),
        },
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message ?? 'Failed to reopen ticket.')
      }

      toast.success(result.message ?? 'Ticket reopened successfully.')

      await mutate()

      onOpenChange(false)
    } catch (error: any) {
      toast.error(error.message ?? 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Reopen Support Ticket</DialogTitle>

          <DialogDescription>
            Please tell us why this ticket needs to be reopened. This reason
            will be added to the ticket history and visible to the support team.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* ============================================================
                REOPEN REASON
            ============================================================ */}

            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason</FormLabel>

                  <FormControl>
                    <Textarea
                      {...field}
                      rows={6}
                      maxLength={500}
                      disabled={loading}
                      placeholder="Explain why this ticket should be reopened..."
                      className="resize-none"
                    />
                  </FormControl>

                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>
                      Provide enough information for the support team to
                      continue working on this ticket.
                    </span>

                    <span>{field.value.length}/500</span>
                  </div>

                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => {
                  form.reset({
                    reason: '',
                  })

                  onOpenChange(false)
                }}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="destructive"
                disabled={loading || !form.formState.isValid}
              >
                {loading ? 'Reopening...' : 'Reopen Ticket'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
