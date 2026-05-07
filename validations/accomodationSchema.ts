// validations/accomodationSchema.ts

import { z } from "zod";

/* =========================
   HELPERS
========================= */

const getTimeString = (date: Date) => {
  return `${date.getHours().toString().padStart(2, "0")}:${date
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;
};

/* =========================
   SCHEMA
========================= */

export const RoomSchema = z
  .object({
    _id: z.string().optional(),

    hotelId: z.string().min(1, "Hotel is required"),

    numberOfRooms: z
      .number({
        invalid_type_error: "Must be a number",
      })
      .min(1, "At least 1 room required"),

    checkinDateTime: z.date({
      required_error: "Checkin date & time is required",
      invalid_type_error: "Invalid checkin date",
    }),

    checkoutDateTime: z.date({
      required_error: "Checkout date & time is required",
      invalid_type_error: "Invalid checkout date",
    }),

    // Hidden validation fields
    hotelCheckinTime: z.string().optional(),

    hotelCheckoutTime: z.string().optional(),
  })

  /* =========================
     CUSTOM VALIDATIONS
  ========================= */
  .superRefine((data, ctx) => {
    /* =========================
       Required Validation
    ========================= */

    if (!data.checkinDateTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Checkin date & time is required",
        path: ["checkinDateTime"],
      });
    }

    if (!data.checkoutDateTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Checkout date & time is required",
        path: ["checkoutDateTime"],
      });
    }

    /* =========================
       Checkout > Checkin
    ========================= */

    if (
      data.checkinDateTime &&
      data.checkoutDateTime &&
      data.checkoutDateTime <= data.checkinDateTime
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Checkout must be after Checkin",
        path: ["checkoutDateTime"],
      });
    }

    /* =========================
       Checkin Time Validation
    ========================= */

    if (data.hotelCheckinTime && data.checkinDateTime) {
      const selectedCheckinTime = getTimeString(
        data.checkinDateTime
      );

      if (selectedCheckinTime !== data.hotelCheckinTime) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Checkin time must be exactly ${data.hotelCheckinTime}`,
          path: ["checkinDateTime"],
        });
      }
    }

    /* =========================
       Checkout Time Validation
    ========================= */

    if (data.hotelCheckoutTime && data.checkoutDateTime) {
      const selectedCheckoutTime = getTimeString(
        data.checkoutDateTime
      );

      if (
        selectedCheckoutTime !== data.hotelCheckoutTime
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Checkout time must be exactly ${data.hotelCheckoutTime}`,
          path: ["checkoutDateTime"],
        });
      }
    }
  });

/* =========================
   TYPES
========================= */

export type RoomFormValues = z.infer<
  typeof RoomSchema
>;



// Transfer Accomodation schema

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