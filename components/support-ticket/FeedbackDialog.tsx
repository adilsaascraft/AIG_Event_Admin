'use client'

import { useEffect, useState } from 'react'
import { KeyedMutator } from 'swr'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'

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
  FeedbackSupportTicketSchema,
  FeedbackSupportTicketValues,
} from '@/validations/supportSchema'

type FeedbackDialogProps = {
  ticketId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  mutate: KeyedMutator<any>
}

export default function FeedbackDialog({
  ticketId,
  open,
  onOpenChange,
  mutate,
}: FeedbackDialogProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<FeedbackSupportTicketValues>({
    resolver: zodResolver(FeedbackSupportTicketSchema),

    defaultValues: {
      rating: 5,
      comment: '',
    },
  })

  useEffect(() => {
    if (!open) {
      form.reset({
        rating: 5,
        comment: '',
      })
    }
  }, [open, form])

  /* ============================================================
      SUBMIT FEEDBACK
  ============================================================ */

  const onSubmit = async (values: FeedbackSupportTicketValues) => {
    try {
      setLoading(true)

      const token = localStorage.getItem('token')

      if (!token) {
        toast.error('Please login again.')
        return
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/support-ticket/${ticketId}/feedback`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',

            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            rating: values.rating,
            comment: values.comment,
          }),
        },
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message ?? 'Failed to submit feedback.')
      }

      toast.success(result.message ?? 'Feedback submitted successfully.')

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
          <DialogTitle>Submit Feedback</DialogTitle>

          <DialogDescription>
            Please rate your overall support experience and share your feedback.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* ============================================================
                RATING
            ============================================================ */}

            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rating</FormLabel>

                  <FormControl>
                    <div className="flex flex-wrap gap-2">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <Button
                          key={rating}
                          type="button"
                          variant={
                            field.value === rating ? 'default' : 'outline'
                          }
                          className="h-11 w-11 p-0"
                          disabled={loading}
                          onClick={() => field.onChange(rating)}
                        >
                          {rating}
                        </Button>
                      ))}
                    </div>
                  </FormControl>

                  <p className="text-xs text-muted-foreground">
                    1 = Poor &nbsp;•&nbsp; 5 = Excellent
                  </p>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* ============================================================
                COMMENT
            ============================================================ */}

            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comment</FormLabel>

                  <FormControl>
                    <Textarea
                      {...field}
                      rows={5}
                      maxLength={500}
                      disabled={loading}
                      placeholder="Share your experience with the support team..."
                      className="resize-none"
                    />
                  </FormControl>

                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>
                      Your feedback helps us improve our support experience.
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
                    rating: 5,
                    comment: '',
                  })

                  onOpenChange(false)
                }}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={loading || !form.formState.isValid}
              >
                {loading ? 'Submitting...' : 'Submit Feedback'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
