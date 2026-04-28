import { z } from 'zod';

export const OrganizerFormSchema = z.object({
  _id: z.string().optional(), // for Edit mode

  organizerName: z
    .string()
    .min(1, ' cannot be empty.')
    .max(50, ' cannot exceed 50 characters.'),

  contactPersonName: z
    .string()
    .min(1, 'cannot be empty.')
    .max(30, 'cannot exceed 30 characters.'),

  contactPersonEmail: z
    .string()
    .email('Please enter a valid email address.')
    .max(30, 'Email cannot exceed 30 characters.'),

  contactPersonMobile: z
    .string()
    .min(10, 'Mobile number must be 10 digits.')
    .max(10, 'Mobile number must be 10 digits.')
    .regex(/^\d{10}$/, 'Mobile number must contain only digits.'),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(30, 'Status cannot exceed 30 characters.'),

    category: z
    .string()
    .min(1, 'category is required.')
    .max(30, 'category cannot exceed 30 characters.'),
});

export type OrganizerFormValues = z.infer<typeof OrganizerFormSchema>;
