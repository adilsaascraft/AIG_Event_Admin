import { z } from 'zod';

// Exhibitor Category Schema and Types
export const ExhibitorCategorySchema = z.object({
  _id: z.string().optional(), // for Edit mode

  categoryName: z
    .string()
    .min(1, 'Exhibitor category name cannot be empty.')
    .max(50, 'Exhibitor category name cannot exceed 50 characters.'),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(30, 'Status cannot exceed 30 characters.'),
});

export type ExhibitorCategoryValues = z.infer<typeof ExhibitorCategorySchema>;



// Exhibitor Hall Schema and Types
export const ExhibitorHallSchema = z.object({
  _id: z.string().optional(), // for Edit mode

  hallName: z
    .string()
    .min(1, 'Hall name cannot be empty.')
    .max(50, 'Hall name cannot exceed 50 characters.'),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(30, 'Status cannot exceed 30 characters.'),
});

export type ExhibitorHallValues = z.infer<typeof ExhibitorHallSchema>;




// Exhibitor Booth Schema and Types
export const ExhibitorBoothSchema = z.object({
  _id: z.string().optional(), // for Edit mode

  booth: z
    .string()
    .min(1, 'Booth name cannot be empty.')
    .max(50, 'Booth name cannot exceed 50 characters.'),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(30, 'Status cannot exceed 30 characters.'),

  hall: z
    .string()
    .min(1, 'Hall name is required.')
    .max(30, 'Hall name cannot exceed 30 characters.'),

  stallType: z
    .string()
    .min(1, 'Stall type is required.')
    .max(30, 'Stall type cannot exceed 30 characters.'),

  boothImageUpload: z
    .instanceof(File)
    .refine(
      (file) => file.type === 'application/pdf',
      'Please upload a PDF file only.'
    )
    .optional(),
});

export type ExhibitorBoothValues = z.infer<typeof ExhibitorBoothSchema>;




// Add Exhibitor schema 

export const AddExhibitorSchema = z.object({
  _id: z.string().optional(), // For edit mode

  // Backend: eventId: ObjectId (required)
  eventId: z.string().min(1, "Event ID is required."),

  // exhibitorName
  exhibitorName: z
    .string()
    .min(1, "Exhibitor name cannot be empty.")
    .max(50, "Exhibitor name cannot exceed 50 characters."),

  contactPersonName: z
    .string()
    .min(1, "Contact person name cannot be empty.")
    .max(50, "Contact person name cannot exceed 50 characters."),

  email: z
    .string()
    .email("Please enter a valid email address.")
    .max(50, "Email cannot exceed 50 characters."),

  additionalEmail: z.string().optional(),

  mobile: z
    .string()
    .min(10, "Mobile number must be 10 digits.")
    .max(10, "Mobile number must be 10 digits.")
    .regex(/^\d{10}$/, "Mobile number must contain only digits."),

  gstNumber: z
    .string()
    .optional(),

  companyAddress: z
    .string()
    .min(1, "Company address cannot be empty.")
    .max(100, "Company address cannot exceed 100 characters."),

  // exhibitorBooth: ObjectId (required)
  exhibitorBooth: z
    .string()
    .min(1, "Exhibitor booth is required."),

  exhibitorCategory: z
    .string()
    .min(1, "Exhibitor category is required.")
    .max(50, "Exhibitor category cannot exceed 50 characters."),

  status: z.string().default("Active").optional(),  // FIX
});

export type AddExhibitorValues = z.infer<typeof AddExhibitorSchema>;
