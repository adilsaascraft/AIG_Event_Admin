import { z } from 'zod';

export const QuotaFormSchema = z.object({
  _id: z.string().optional(), // for Edit mode

  sponsorName: z
    .string()
    .min(1, ' name cannot be empty.')
    .max(50, ' name cannot exceed 50 characters.'),

  quota: z
    .string()
    .min(1, 'Minimum quota number must be 1 digits.')
    .max(4, 'Maximum quota number can not exceed 4 digits.'),
    status: z
    .string()
    .min(1, 'Status is required.')
    .max(30, 'Status cannot exceed 30 characters.'),
});

export type QuotaFormValues = z.infer<typeof QuotaFormSchema>;
