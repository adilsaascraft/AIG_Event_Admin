// AddRoomForm.tsx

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

import {
  RoomSchema,
  RoomFormValues,
} from "@/validations/accomodationSchema";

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
  defaultValues?: any;
  data?: string | null;
  onClose: () => void;
  onSuccess: () => void;
};

export default function AddRoomForm({
  data,
  defaultValues,
  onSuccess,
}: Props) {
  const { eventId } = useParams();

  const [loading, setLoading] = useState(false);

  // ======================
  // FETCH ROOM
  // ======================

  const { data: roomRes, isLoading: roomLoading } = useSWR(
    data
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/add-rooms/${data}`
      : null,
    fetcher
  );

  const roomData = roomRes?.data;

  // ======================
  // FETCH HOTELS
  // ======================

  const { data: hotelRes } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/hotels/active`,
    fetcher
  );

  const hotels = hotelRes?.data || [];

  // ======================
  // FORM
  // ======================

  const form = useForm<RoomFormValues>({
    resolver: zodResolver(RoomSchema),
    mode: "onChange",
    defaultValues: {
      hotelId: "",

      numberOfRooms: undefined,

      checkinDateTime: defaultValues?.checkinDateTime
        ? new Date(defaultValues.checkinDateTime)
        : undefined,

      checkoutDateTime: defaultValues?.checkoutDateTime
        ? new Date(defaultValues.checkoutDateTime)
        : undefined,

      hotelCheckinTime: "",

      hotelCheckoutTime: "",
    },
  });

  // ======================
  // WATCH HOTEL
  // ======================

  const selectedHotelId = form.watch("hotelId");

  const selectedHotel = hotels.find(
    (hotel: any) => hotel._id === selectedHotelId
  );
  const checkinValue = form.watch(
    "checkinDateTime"
  );

  // ======================
  // SET HOTEL TIMINGS
  // ======================

  useEffect(() => {
    if (selectedHotel) {
      form.setValue(
        "hotelCheckinTime",
        selectedHotel.checkinTime
      );

      form.setValue(
        "hotelCheckoutTime",
        selectedHotel.checkoutTime
      );
    }
  }, [selectedHotel, form]);


  useEffect(() => {
    if (
      checkinValue &&
      selectedHotel?.checkoutTime
    ) {
      // Clone checkin date
      const autoCheckout = new Date(
        checkinValue
      );

      // Next day
      autoCheckout.setDate(
        autoCheckout.getDate() + 1
      );

      // Apply hotel checkout time
      const [hours, minutes] =
        selectedHotel.checkoutTime.split(":");

      autoCheckout.setHours(
        Number(hours),
        Number(minutes),
        0,
        0
      );

      // Auto set checkout
      form.setValue(
        "checkoutDateTime",
        autoCheckout,
        {
          shouldValidate: true,
        }
      );
    }
  }, [checkinValue, selectedHotel, form]);

  // ======================
  // RESET EDIT DATA
  // ======================

  useEffect(() => {
    if (roomData) {
      form.reset({
        _id: roomData._id,

        hotelId: roomData.hotelId?._id || "",

        numberOfRooms:
          roomData.numberOfRooms || 1,

        checkinDateTime:
          roomData.checkinDateTime
            ? new Date(roomData.checkinDateTime)
            : undefined,

        checkoutDateTime:
          roomData.checkoutDateTime
            ? new Date(roomData.checkoutDateTime)
            : undefined,

        hotelCheckinTime:
          roomData.hotelId?.checkinTime || "",

        hotelCheckoutTime:
          roomData.hotelId?.checkoutTime || "",
      });
    }
  }, [roomData, form]);

  // ======================
  // SUBMIT
  // ======================

  const onSubmit = async (
    values: RoomFormValues
  ) => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const method = values._id
        ? "PUT"
        : "POST";

      const url = values._id
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/add-rooms/${values._id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/add-rooms`;

      const res = await fetch(url, {
        method,

        headers: {
          "Content-Type": "application/json",

          Authorization: token
            ? `Bearer ${token}`
            : "",
        },

        body: JSON.stringify({
          hotelId: values.hotelId,

          numberOfRooms:
            values.numberOfRooms,

          checkinDateTime:
            values.checkinDateTime,

          checkoutDateTime:
            values.checkoutDateTime,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message);
      }

      toast(
        values._id
          ? "Room updated successfully!"
          : "Room created successfully!",
        {
          description:
            getIndianFormattedDate(),
        }
      );

      onSuccess();

      form.reset();
    } catch (err: any) {
      toast.error(
        err.message ||
        "Something went wrong ❌"
      );
    } finally {
      setLoading(false);
    }
  };

  // ======================
  // UI
  // ======================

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
                  <FormLabel>
                    Hotel *
                  </FormLabel>

                  <Select
                    onValueChange={
                      field.onChange
                    }
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select Hotel" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      {hotels.map(
                        (hotel: any) => (
                          <SelectItem
                            key={hotel._id}
                            value={hotel._id}
                          >
                            {hotel.hotelName}
                          </SelectItem>
                        )
                      )}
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
                  <FormLabel>
                    Number of Rooms *
                  </FormLabel>

                  <FormControl>
                    <Input
                      type="number"
                      value={
                        field.value ?? ""
                      }
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === ""
                            ? ""
                            : Number(
                              e.target.value
                            )
                        )
                      }
                      placeholder="Enter number of rooms"
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* HOTEL TIMINGS */}
            {selectedHotel && (
              <div className="grid grid-cols-2 gap-4 rounded-xl border bg-slate-50 p-4">
                <div>
                  <p className="text-xs text-slate-500">
                    Standard Check-in
                  </p>

                  <p className="text-sm font-semibold text-sky-800">
                    {
                      selectedHotel.checkinTime
                    }
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Standard Check-out
                  </p>

                  <p className="text-sm font-semibold text-sky-800">
                    {
                      selectedHotel.checkoutTime
                    }
                  </p>
                </div>
              </div>
            )}

            {/* CHECKIN */}
            <FormField
              control={form.control}
              name="checkinDateTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Check-in *
                  </FormLabel>

                  <FormControl>
                    <DateTimePicker
                    disabled={false}
                      value={field.value}
                      onChange={
                        field.onChange
                      }
                      mode="datetime"
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* CHECKOUT */}
            <FormField
              control={form.control}
              name="checkoutDateTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Check-out *
                  </FormLabel>

                  <FormControl>
                    <div className="pointer-events-none opacity-70">
                      <DateTimePicker
                      disabled={false}
                        value={field.value}
                        onChange={field.onChange}
                        mode="datetime"
                      />
                    </div>
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />
            <p className="text-xs text-sky-800 hover:text-sky-900">
  Checkout is automatically calculated
  based on hotel standard checkout time.
</p>
          </form>
        </Form>
      </div>

      {/* FOOTER */}
      <div className="sticky bottom-0 flex justify-between border-t px-6 py-4">
        <SheetClose asChild>
          <Button
            variant="outline"
            disabled={
              loading || roomLoading
            }
          >
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="room-form"
          disabled={
            loading || roomLoading
          }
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