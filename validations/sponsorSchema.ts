import { z } from 'zod';

// Sponsor Category Schema and Types
export const SponsorCategorySchema = z.object({
  _id: z.string().optional(), // for Edit mode

  categoryName: z
    .string()
    .min(1, ' sponsor category name cannot be empty.')
    .max(50, ' sponsor category name cannot exceed 50 characters.'),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(50, 'Status cannot exceed 50 characters.'),
});

export type SponsorCategoryValues = z.infer<typeof SponsorCategorySchema>;



// Sponsor Hall Schema and Types
export const SponsorHallSchema = z.object({
  _id: z.string().optional(), // for Edit mode

  hallName: z
    .string()
    .min(1, ' hall name cannot be empty.')
    .max(50, ' hall name cannot exceed 50 characters.'),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(50, 'Status cannot exceed 50 characters.'),
});

export type SponsorHallValues = z.infer<typeof SponsorHallSchema>;






// Sponsor Booth Schema and Types
export const SponsorBoothSchema = z.object({
  _id: z.string().optional(), // for Edit mode

  booth: z
    .string()
    .min(1, "booth name cannot be empty.")
    .max(50, "booth name cannot exceed 50 characters."),

  status: z
    .string()
    .min(1, "Status is required.")
    .max(50, "Status cannot exceed 50 characters."),

  hall: z
    .string()
    .min(1, "hall name is required.")
    .max(50, "hall name cannot exceed 50 characters."),

  stallType: z
    .string()
    .min(1, "stall type is required.")
    .max(50, "stall type cannot exceed 50 characters."),

  boothImageUpload: z
    .instanceof(File)
    .refine(
      (file) => file.type === "application/pdf",
      "Please upload a PDF file only."
    )
    .optional(),
})

export type SponsorBoothValues = z.infer<typeof SponsorBoothSchema>







//Add sposnor form schema and type

// ✅ Updated Schema
export const AddSponsorSchema = z.object({
  _id: z.string().optional(), // For edit mode

  sponsorName: z
    .string()
    .min(1, 'Sponsor name cannot be empty.')
    .max(50, 'Sponsor name cannot exceed 50 characters.'),

  contactPersonName: z
    .string()
    .min(1, 'Contact person name cannot be empty.')
    .max(50, 'Contact person name cannot exceed 50 characters.'),

  email: z
    .string()
    .email('Please enter a valid email address.')
    .max(50, 'Email cannot exceed 50 characters.'),

  additionalEmail: z.string().optional(),
    

  mobile: z
    .string()
    .min(10, 'Mobile number must be 10 digits.')
    .max(10, 'Mobile number must be 10 digits.')
    .regex(/^\d{10}$/, 'Mobile number must contain only digits.'),

  gstNumber: z
    .string()
    .regex(
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
      "Enter a valid GSTIN (15 uppercase alphanumeric characters)"
    )
    .max(15, "GST number cannot exceed 15 characters.")
    .min(15, "GST number must be exactly 15 characters."),

  companyAddress: z
    .string()
    .min(1, 'Company address cannot be empty.')
    .max(100, 'Company address cannot exceed 100 characters.'),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(50, 'Status cannot exceed 50 characters.'),
})

export type AddSponsorValues = z.infer<typeof AddSponsorSchema>


// Sponsor Registration Quota Schema 
export const RegistrationQuotaSchema = z.object({
  _id: z.string().optional(), // For edit mode
  sponsorId: z.string().min(1, "Sponsor is required"),
  sponsorName: z.string().optional(), // For UI display only
  quota: z
    .string()
    .min(1, "Quota is required.")
    .regex(/^\d+$/, "Quota must be a number.")
    .max(4, "Maximum quota number cannot exceed 9999."),
    startDateTime: z.coerce.date({
      message: "Start date time is required",
    }),
    endDateTime: z.coerce.date({
      message: "End date time is required",
    }),
    status: z
      .string()
      .min(1, 'Status is required.')
      .max(30, 'Status cannot exceed 30 characters.'),
  usedRegistrations:z.number().optional(),
  remainingQuota:z.number().optional(),
})
// ✅ Required validation (after optional)
  .refine((data) => data.startDateTime, {
    message: "Start date & time is required",
    path: ["startDateTime"],
  })

  .refine((data) => data.endDateTime, {
    message: "End date & time is required",
    path: ["endDateTime"],
  })

  // ✅ Logical validation
  .refine(
    (data) =>
      data.startDateTime &&
      data.endDateTime &&
      data.endDateTime > data.startDateTime,
    {
      message: "End date must be after Start date",
      path: ["endDateTime"],
    }
  );

export type RegistrationQuotaValues = z.infer<typeof RegistrationQuotaSchema>



// Sponsor Accomodation Quota Schema 
export const AccomodationQuotaSchema = z.object({
  _id: z.string().optional(),

  sponsorId: z.string().min(1, "Sponsor is required"),

  quotaId: z.string().min(1, "Date selection is required"),

  numberOfQuota: z.coerce
    .number()
    .min(1, "Number of quota required"),

  // UI only fields
  hotelName: z.string().optional(),
  checkinDate: z.string().optional(),
  availableRooms: z.number().optional(),
})

export type AccomodationQuotaValues = z.infer<typeof AccomodationQuotaSchema>


// Sponsor Travel Quota Schema 
export const TravelQuotaSchema = z.object({
  _id: z.string().optional(), // For edit mode
  sponsorId: z.string().min(1, "Sponsor is required"),
  sponsorName: z.string().optional(), // For UI display only
  quota: z
    .string()
    .min(1, "Quota is required.")
    .regex(/^\d+$/, "Quota must be a number.")
    .max(4, "Maximum quota number cannot exceed 9999."),
    startDate: z.date({ required_error: "Start date is required." }),
    endDate: z.date({ required_error: "End date is required." }),
  status: z.enum(["Active", "Inactive"], {
    required_error: "Status is required",
  }),
})

export type TravelQuotaValues = z.infer<typeof TravelQuotaSchema>


// Sponsor Assign Booth Schema 
export const AssignBoothSchema = z.object({
  _id: z.string().optional(), // For edit mode
  sponsorId: z.string().min(1, "Sponsor is required"),
  sponsorName: z.string().optional(), // For UI display only
  boothId: z.string().min(1, "Booth is required"),
  booth: z.string().optional(), // For UI display only
})

export type AssignBoothValues = z.infer<typeof AssignBoothSchema>











