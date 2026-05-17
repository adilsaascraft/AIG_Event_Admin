import { z } from "zod";

export const BulkRegistrationFormSchema = z
  .object({
    _id: z.string().optional(),

    // 🔹 Core User Mapping
    userId: z.string().optional(),
    prefix: z.string().optional(),
    name: z.string().min(1, "Attendee name is required"),
    gender: z.string().min(1, "Gender is required"),
    cardProfileId: z.string().min(1, "Badge type is required"),
    email: z.string().email("Invalid email"),
    mobile: z
      .string()
      .min(10, "Mobile number must be at least 10 digits")
      .max(10, "Mobile number must be at most 10 digits")
      .regex(/^\d+$/, "Mobile number must contain only numbers"),

    // 🔹 Professional Info
    affiliation: z.string().min(1, "Affiliation is required"),
    designation: z.string().min(1, "Designation is required"),
    department: z.string().min(1, "Department is required"),

    // 🔹 Address Info
    address: z.string().min(1, "Primary address is required"),
    country: z.string().min(1, "Country is required"),
    state: z.string().min(3, "State is required"),
    city: z.string().min(1, "City is required"),
    pincode: z
      .string()
      .min(4, "Postal code must be at least 4 digits")
      .max(10, "Postal code must be at most 10 digits")
      .regex(/^\d+$/, "Postal code must contain only numbers"),

    // 🔹 Medical Info
    mciRegistered: z.enum(["yes", "no"]).optional(),
    mciNumber: z.string().optional(),
    mciState: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.mciRegistered === "yes") {
      if (!data.mciNumber) {
        ctx.addIssue({
          path: ["mciNumber"],
          message: "MCI Number is required when registered",
          code: z.ZodIssueCode.custom,
        });
      }

      if (!data.mciState) {
        ctx.addIssue({
          path: ["mciState"],
          message: "MCI State is required when registered",
          code: z.ZodIssueCode.custom,
        });
      }
    }
  });

export type BulkRegistrationFormValues =
  z.infer<typeof BulkRegistrationFormSchema>;