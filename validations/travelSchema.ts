import { z } from "zod";

export const TravelAgentSchema = z.object({
  _id: z.string().optional(), // For edit mode

  eventId: z.string().min(1, "Event ID is required."),

  agentName: z
    .string()
    .min(1, "Agent name cannot be empty.")
    .max(50, "Agent name cannot exceed 50 characters."),

  email: z
    .string()
    .email("Please enter a valid email address.")
    .max(50, "Email cannot exceed 50 characters."),

  mobile: z
    .string()
    .min(10, "Mobile number must be 10 digits.")
    .max(10, "Mobile number must be 10 digits.")
    .regex(/^\d{10}$/, "Mobile number must contain only digits."),

  company: z
    .string()
    .min(1, "Company name is required.")
    .max(50, "Company name cannot exceed 50 characters."),

  city: z
    .string()
    .min(1, "City is required.")
    .max(50, "City cannot exceed 50 characters."),

  status: z.enum(["Active", "Inactive"], {
    required_error: "Status is required.",
  }),
});

export type TravelAgentValues = z.infer<typeof TravelAgentSchema>;



// All Travel Schema 
const MIN_PDF_SIZE = 1 * 1024
const MAX_PDF_SIZE = 2 * 1024 * 1024

const isBrowser = typeof window !== "undefined"

/* ================= PDF ================= */
const idSchema = z.union([
  z.literal(""),
  z.string().url(),
  z
    .any()
    .refine((files) => {
      if (!isBrowser) return true
      return files instanceof FileList && files.length === 1
    }, "Upload Government ID Card in PDF.")
    .refine((files) => {
      if (!isBrowser) return true
      return files[0]?.type === "application/pdf"
    }, "Only PDF allowed.")
    .refine((files) => {
      if (!isBrowser) return true
      return files[0]?.size <= MAX_PDF_SIZE
    }, "Max 2MB allowed."),
])
export const AllTravelSchema = z
  .object({
    _id: z.string().optional(),

    eventId: z.string().min(1, "Event ID is required."),
    eventRegistrationId: z.string().min(1, "Registration is required."),
    travelAgentId: z.string().min(1, "Travel agent is required."),
    idUpload: idSchema,
    fullName: z.string().min(3, "Full name required "),

    // ========================
    // ARRIVAL
    // ========================
    arrivalPickupPoint: z.string().min(1, "Pickup point is required."),
    arrivalPickupPointType: z.string().min(1, "Pickup type is required."),

    arrivalPickupDateTime: z.coerce.date({
      message: "Arrival date time is required",
    }),

    arrivalDropOffPoint: z.string().min(1, "Drop point is required."),

    // ========================
    // DEPARTURE
    // ========================
    departurePickupPoint: z.string().min(1, "Pickup point is required."),
    departurePickupPointType: z.string().min(1, "Pickup type is required."),

    departurePickupDateTime: z.coerce.date({
      message: "Departure date time is required",
    }),

    departureDropOffPoint: z.string().min(1, "Drop point is required."),
  })

  // ✅ Required validation (after optional)
  .refine((data) => data.arrivalPickupDateTime, {
    message: "Arrival date & time is required",
    path: ["arrivalPickupDateTime"],
  })

  .refine((data) => data.departurePickupDateTime, {
    message: "Departure date & time is required",
    path: ["departurePickupDateTime"],
  })

  // ✅ Logical validation
  .refine(
    (data) =>
      data.arrivalPickupDateTime &&
      data.departurePickupDateTime &&
      data.departurePickupDateTime > data.arrivalPickupDateTime,
    {
      message: "Departure must be after arrival",
      path: ["departurePickupDateTime"],
    }
  );

export type AllTravelValues = z.infer<typeof AllTravelSchema>;


// Assign Travel Schema 

export const AssignTravelSchema = z.object({
  assigneeType: z.enum(["marketing", "team", "other"]),

  assigneeId: z
    .string()
    .min(1, "Please select a team member."),

  travelIds: z
    .array(z.string())
    .min(1, "Select at least one travel."),
});

export type AssignTravelValues = z.infer<typeof AssignTravelSchema>;




export const TransferTravelSchema = z.object({
  sponsorId: z
    .string()
    .min(1, "Sponsor is required."),

  eventRegistrationId: z
    .array(z.string().min(1))
    .min(1, "Select at least one delegate."),
});

export type TransferTravelValues = z.infer<typeof TransferTravelSchema>;



