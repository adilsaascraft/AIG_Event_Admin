import { z } from "zod";

export const RoomSchema = z.object({
  _id: z.string().optional(),

  hotelId: z.string().min(1, "Hotel is required"),

  numberOfRooms: z
    .number({ invalid_type_error: "Must be a number" })
    .min(1, "At least 1 room required"),
  startDateTime: z.coerce.date({
    message: "Start date time is required",
  }),
  endDateTime: z.coerce.date({
    message: "End date time is required",
  }),
})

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

export type RoomFormValues = z.infer<typeof RoomSchema>;




export const TransferAccommodationSchema = z.object({
  sponsorId: z
    .string()
    .min(1, "Sponsor is required."),

  eventRegistrationId: z
    .array(z.string().min(1))
    .min(1, "Select at least one delegate."),
});

export type TransferAccommodationValues = z.infer<
  typeof TransferAccommodationSchema
>;