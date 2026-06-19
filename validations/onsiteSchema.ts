import { z } from 'zod'

// Scan Type Schema and Types
export const ScanTypeSchema = z
  .object({
    /**
     * EDIT MODE
     */

    _id: z.string().optional(),

    /**
     * DISPLAY NAME
     */

    scanType: z
      .string()
      .trim()
      .min(1, 'Scan Type is required.')
      .max(100, 'Scan Type cannot exceed 100 characters.'),

    /**
     * UNIQUE CODE
     */

    scanCode: z
      .string()
      .trim()
      .min(1, 'Scan Code is required.')
      .max(50, 'Scan Code cannot exceed 50 characters.')
      .transform((val) => val.toUpperCase()),

    /**
     * DESCRIPTION
     */

    description: z
      .string()
      .trim()
      .max(500, 'Description cannot exceed 500 characters.')
      .optional()
      .or(z.literal('')),

    /**
     * SCAN MODE
     */

    scanMode: z.enum(['single', 'multiple'], {
      required_error: 'Scan Mode is required.',
      invalid_type_error: 'Invalid Scan Mode.',
    }),

    /**
     * RE-ENTRY
     */

    allowReEntry: z.boolean(),

    /**
     * STATUS
     */

    status: z.enum(['Active', 'Inactive'], {
      required_error: 'Status is required.',
      invalid_type_error: 'Invalid Status.',
    }),
  })

export type ScanTypeValues = z.infer<typeof ScanTypeSchema>




// Manual badge profile creation schema and types

export const BadgeProfileFormSchema = z.object({
  _id: z.string().optional(),
  prefix: z.string().optional(),
  name: z.string().min(1, 'Attendee name is required'),
  gender: z.string().min(1, 'Gender is required'),
  cardProfileId: z.string().min(1, 'Badge type is required'),
  badgeProfileId: z.string().optional(),
  email: z.string().email('Invalid email'),
  mobile: z
    .string()
    .min(10, 'Mobile number must be at least 10 digits')
    .max(10, 'Mobile number must be at most 10 digits')
    .regex(/^\d+$/, 'Mobile number must contain only numbers'),
})

export type BadgeProfileFormValues = z.infer<typeof BadgeProfileFormSchema>



// Login Form Schema

export const LoginFormSchema = z.object({
  _id: z.string().optional(),
  name: z.string().min(1, 'User name / Team name is required'),
  loginToken: z.string().optional(),
  status: z
      .string()
      .min(1, 'Status is required.')
      .max(30, 'Status cannot exceed 30 characters.'),
})

export type LoginFormValues = z.infer<typeof LoginFormSchema>
