import { stallType } from '@/lib/constants';
import { z } from 'zod';

export const OrganizerFormSchema = z.object({
  _id: z.string().optional(), // for Edit mode

  sessions: z.string().optional(),
  organizerName: z
    .string()
    .min(1, ' name cannot be empty.')
    .max(50, ' name cannot exceed 50 characters.'),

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
     hall: z
    .string()
    .min(1, 'hall is required.')
    .max(30, 'hall cannot exceed 30 characters.'),
    track: z
    .string()
    .min(1, 'track is required.')
    .max(30, 'track cannot exceed 30 characters.'),
    
    faculty: z
    .string()
    .min(1, 'required.')
    .max(30, 'cannot exceed 30 characters.'),
    description: z.string().optional(),
    startTime: z.string().optional(),
startDurationHr: z.string().optional(),
startDurationMin: z.string().optional(),
endTime: z.string().optional(),
endDurationHr: z.string().optional(),
endDurationMin: z.string().optional(),

});


export type OrganizerFormValues = z.infer<typeof OrganizerFormSchema>;
