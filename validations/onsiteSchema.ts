import { z } from 'zod';

// Scan Type Schema and Types
export const ScanTypeSchema = z.object({
  _id: z.string().optional(), // for Edit mode

  scanType: z
    .string()
    .min(1, 'Scan type cannot be empty.')
    .max(50, 'Scan type cannot exceed 50 characters.'),

  scanMode: z.enum(['Single Scan', 'Multi Scan'], {
    required_error: 'Scan mode is required.',
    invalid_type_error: 'Invalid scan mode.',
  }),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(50, 'Status cannot exceed 50 characters.'),
});

export type ScanTypeValues = z.infer<typeof ScanTypeSchema>;