import { z } from 'zod'

export const CreateSupportTicketSchema = z.object({
  eventId: z.string().trim().min(1, 'Please select an event.'),

  moduleId: z
    .string()
    .trim()
    .min(1, 'Module is required.')
    .max(100, 'Module cannot exceed 100 characters.'),

  subModuleId: z
    .string()
    .trim()
    .max(100, 'Sub Module cannot exceed 100 characters.')
    .optional()
    .or(z.literal('')),

  priority: z.string().min(1, 'Please Select a priority'),

  subject: z
    .string()
    .trim()
    .min(5, 'Subject must be at least 5 characters.')
    .max(150, 'Subject cannot exceed 150 characters.'),

  description: z
    .string()
    .trim()
    .min(20, 'Description must be at least 20 characters.')
    .max(3000, 'Description cannot exceed 3000 characters.'),

  attachments: z.array(z.instanceof(File)).optional(),
})

export type CreateSupportTicketValues = z.infer<
  typeof CreateSupportTicketSchema
>

export const ReplySupportTicketSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Reply message is required.')
    .max(5000, 'Reply cannot exceed 5000 characters.'),

  attachments: z.array(z.instanceof(File)).optional(),
})

export type ReplySupportTicketValues = z.infer<typeof ReplySupportTicketSchema>

export const FeedbackSupportTicketSchema = z.object({
  rating: z
    .number({
      required_error: 'Rating is required.',
      invalid_type_error: 'Rating must be a number.',
    })
    .int('Rating must be a whole number.')
    .min(1, 'Rating must be at least 1.')
    .max(5, 'Rating cannot exceed 5.'),

  comment: z
    .string()
    .trim()
    .min(1, 'Feedback comment is required.')
    .max(1000, 'Comment cannot exceed 1000 characters.'),
})

export type FeedbackSupportTicketValues = z.infer<
  typeof FeedbackSupportTicketSchema
>


export const ReopenSupportTicketSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(10, 'Please provide at least 10 characters.')
    .max(1000, 'Reason cannot exceed 1000 characters.'),
})

export type ReopenSupportTicketValues = z.infer<
  typeof ReopenSupportTicketSchema
>