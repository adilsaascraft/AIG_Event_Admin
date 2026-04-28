import z from "zod";

// Abstract Type Schema Schema and Types
export const AbstractTypeSchema = z.object({
  _id: z.string().optional(), // for Edit mode

  typeName: z
    .string()
    .min(1, ' abstract type name cannot be empty.')
    .max(50, ' abstract type name cannot exceed 50 characters.'),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(50, 'Status cannot exceed 50 characters.'),
});

export type AbstractTypeValues = z.infer<typeof AbstractTypeSchema>;



// Abstarct category 

export const AbstractCategorySchema = z.object({
  _id: z.string().optional(),

  eventId: z.string().min(1, "Event ID is required."),

  // Label shown on user side
  categoryLabel: z
    .string()
    .min(1, "Category label is required.")
    .max(50, "Category label cannot exceed 50 characters."),

  // IMPORTANT: array of OBJECTS (not string[])
  categoryOptions: z
    .array(
      z.object({
        value: z.string().min(1, "Option cannot be empty."),
      })
    )
    .min(1, "At least one category option is required."),

  status: z.enum(["Active", "Inactive"], {
    errorMap: () => ({ message: "Status is required." }),
  }),
});

export type AbstractCategoryValues = z.infer<typeof AbstractCategorySchema>;





// Abstract Setting Schema
export const AbstractSettingSchema = z
  .object({
    regRequiredForAbstractSubmission: z.boolean().default(false),
    uploadFileRequired: z.boolean().default(false),
    uploadVideoUrlRequired: z.boolean().default(false),
    message: z.string().optional(),
    abstractGuideline: z.string().optional(),

    abstractSubmissionStartDate: z.date().optional(),
    abstractSubmissionEndDate: z.date().optional(),

    reviewingType: z.enum(["ACCEPT_REJECT", "SCORE_BASED"]).optional(),

    minimumScore: z.number().min(0).optional(),
    maximumScore: z.number().min(0).optional(),


    // ✅ Accept only numbers — no strings
    numberOfAbstractSubmission: z
      .number({
        required_error: "Number of abstract submission is required",
        invalid_type_error: "Only numbers are allowed",
      })
      .min(1, "Minimum 1 abstract submission required"),

    abstractWordCount: z
      .number({
        required_error: "Abstract word count is required",
        invalid_type_error: "Only numbers are allowed",
      })
      .min(1, "Word count must be at least 1"),
  })
  .refine(
    (data) =>
      !data.abstractSubmissionStartDate ||
      !data.abstractSubmissionEndDate ||
      data.abstractSubmissionEndDate >= data.abstractSubmissionStartDate,
    {
      message: "End date cannot be before start date",
      path: ["abstractSubmissionStartDate"],
    }
  )

export type AbstractSettingValues = z.infer<typeof AbstractSettingSchema>;






export const ReviewerSchema = z.object({
  _id: z.string().optional(),

  eventId: z.string().min(1, "Event ID is required"),

  reviewerName: z
    .string()
    .min(1, "Reviewer name is required")
    .max(50, "Name cannot exceed 50 characters"),

  email: z
    .string()
    .email("Enter valid email")
    .min(1, "Email required"),

  /**
   * Dynamic abstract category selections
   * key   -> categoryId
   * value -> selected option
   */
  abstractCategorySelections: z
    .record(z.string().optional()),

  status: z.enum(["Active", "Inactive"], {
    errorMap: () => ({ message: "Status is required" }),
  }),
});

export type ReviewerValues = z.infer<typeof ReviewerSchema>;




