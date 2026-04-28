import { z } from "zod";

export const RoomSchema = z.object({
  _id: z.string().optional(),

  hotelId: z.string().min(1, "Hotel is required"),
  roomCategoryId: z.string().min(1, "Room category is required"),
  roomType: z.string().min(1, "Room type is required"),

  numberOfRooms: z
    .number({ invalid_type_error: "Must be a number" })
    .min(1, "At least 1 room required"),
});

export type RoomFormValues = z.infer<typeof RoomSchema>;