import { z } from 'zod';

export const FacultyFormSchema = z.object({
  _id: z.string().min(1, { message: "ID is required" }),
  regNo: z.string().min(1, { message: "Registration number is required" }),
  name: z.string().min(1, { message: " name is required" }),
  email: z.string().email({ message: "Invalid email format" }),
  mobile: z.string().regex(/^\d{10}$/, { message: "Mobile number must be 10 digits" }),
  city: z.string().min(1, { message: "required" }),
  state: z.string().min(1, { message: "required" }),
  country: z.string().optional(),
});
export type FacultyFormValues = z.infer<typeof FacultyFormSchema>;