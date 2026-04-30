"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import useSWR from "swr";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/lib/imports";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { RoomSchema, RoomFormValues } from "@/validations/accomodationSchema";
import { fetcher } from "@/lib/fetcher";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Button,
  SheetClose,
  toast,
} from "@/lib/imports";

import { Input } from "@/components/ui/input";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { DateTimePicker } from "@/components/DateTimePicker";

// ----------------------
type Props = {
  data?: string | null;
  onClose: () => void;
  onSuccess: () => void;
};

export default function AddRoomForm({ data, onClose, onSuccess }: Props) {
  const { eventId } = useParams();
  const [loading, setLoading] = useState(false);

  // ✅ FETCH ROOM BY ID (EDIT MODE)
  const { data: roomRes, isLoading: roomLoading } = useSWR(
    data
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/add-rooms/${data}`
      : null,
    fetcher
  );

  const roomData = roomRes?.data;

  // ----------------------
  // ✅ HOTEL LIST API (USE YOUR OWN API HERE)
  // ----------------------
  const { data: hotelRes } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/hotels/active`,
    fetcher
  );

  const hotels = hotelRes?.data || [];

  // ----------------------
  // FORM
  // ----------------------
  const form = useForm<RoomFormValues>({
    resolver: zodResolver(RoomSchema),
    defaultValues: {
      hotelId: "",
      numberOfRooms: 1,
      startDateTime: undefined,
      endDateTime: undefined,
    },
  });

  // ✅ RESET FORM (EDIT MODE)
  useEffect(() => {
    if (roomData) {
      form.reset({
        _id: roomData._id,
        hotelId: roomData.hotelId?._id || "",
        numberOfRooms: roomData.numberOfRooms || 1,
        startDateTime: roomData.startDateTime
          ? new Date(roomData.startDateTime)
          : undefined,
        endDateTime: roomData.endDateTime
          ? new Date(roomData.endDateTime)
          : undefined,
      });
    }
  }, [roomData]);

  // ----------------------
  // SUBMIT
  // ----------------------
  const onSubmit = async (values: RoomFormValues) => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const method = values._id ? "PUT" : "POST";

      const url = values._id
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/add-rooms/${values._id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/add-rooms`;

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({
          hotelId: values.hotelId,
          numberOfRooms: values.numberOfRooms,
          startDateTime: values.startDateTime,
          endDateTime: values.endDateTime,
        }),
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.message);

      toast(
        values._id ? "Room updated successfully!" : "Room created successfully!",
        { description: getIndianFormattedDate() }
      );

      onSuccess();
      form.reset();
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌");
    } finally {
      setLoading(false);
    }
  };

  // ----------------------
  // UI
  // ----------------------
  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scroll">
        <Form {...form}>
          <form
            id="room-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 px-4"
          >
            {/* HOTEL */}
            <FormField
              control={form.control}
              name="hotelId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hotel *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select Hotel" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {hotels.map((hotel: any) => (
                        <SelectItem key={hotel._id} value={hotel._id}>
                          {hotel.hotelName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* NUMBER */}
            <FormField
              control={form.control}
              name="numberOfRooms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Number of Rooms *</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === "" ? "" : Number(e.target.value)
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* START */}
            <FormField
              control={form.control}
              name="startDateTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Start Date & Time *</FormLabel>
                  <FormControl>
                    <DateTimePicker
                      value={field.value}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* END */}
            <FormField
              control={form.control}
              name="endDateTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>End Date & Time *</FormLabel>
                  <FormControl>
                    <DateTimePicker
                      value={field.value}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </div>

      {/* FOOTER */}
      <div className="sticky bottom-0 border-t px-6 py-4 flex justify-between">
        <SheetClose asChild>
          <Button variant="outline" disabled={loading || roomLoading}>
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="room-form"
          disabled={loading || roomLoading}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          {loading
            ? data
              ? "Updating..."
              : "Creating..."
            : data
            ? "Update"
            : "Create"}
        </Button>
      </div>
    </div>
  );
}