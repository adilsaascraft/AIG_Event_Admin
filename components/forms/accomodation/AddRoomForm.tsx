"use client";

import { useEffect, useMemo, useState } from "react";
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

type Category = {
  id: string;
  label: string;
  roomType: string;
  hotelId?: string;
};

// ----------------------
type Props = {
  data?: string | null;
  onClose: () => void;
  onSuccess: () => void;
};

export default function AddRoomForm({ data, onClose, onSuccess }: Props) {
  const { eventId } = useParams();
  const [loading, setLoading] = useState(false);

  // ✅ FETCH ROOM BY ID
  const { data: roomRes, isLoading: roomLoading } = useSWR(
    data
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/add-rooms/${data}`
      : null,
    fetcher
  );

  const roomData = roomRes?.data;

  // ----------------------
  // CATEGORY API
  // ----------------------
  const { data: apiData } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/room-categories/active`,
    fetcher
  );

  const list = apiData?.data || [];

  const hotels = useMemo(() => {
    const map = new Map();
    list.forEach((item: any) => {
      map.set(item.hotel?._id, item.hotel?.hotelName);
    });
    return Array.from(map.entries());
  }, [list]);

  const categories = useMemo<Category[]>(() => {
    return list.map((item: any) => ({
      id: item._id,
      label: item.roomCategory,
      roomType: item.roomType,
      hotelId: item.hotel?._id,
    }));
  }, [list]);

  // ----------------------
  // FORM
  // ----------------------
  const form = useForm<RoomFormValues>({
    resolver: zodResolver(RoomSchema),
    defaultValues: {
      hotelId: "",
      roomCategoryId: "",
      roomType: "",
      numberOfRooms: 1,
    },
  });

  // ✅ RESET FROM API
  useEffect(() => {
    if (roomData && categories.length > 0) {
      form.reset({
        _id: roomData._id,
        hotelId: roomData.hotelId?._id || "",
        roomCategoryId: roomData.roomCategoryId?._id || "",
        roomType: roomData.roomCategoryId?.roomType || "",
        numberOfRooms: roomData.numberOfRooms || 1,
      });
    } else if (!data) {
      form.reset({
        hotelId: "",
        roomCategoryId: "",
        roomType: "",
        numberOfRooms: 1,
      });
    }
  }, [roomData, categories.length]);

  const selectedCategory = form.watch("roomCategoryId");

  const selectedCategoryObj = categories.find(
    (c) => c.id === selectedCategory
  );

  // ✅ AUTO ROOM TYPE ONLY
  useEffect(() => {
    if (selectedCategoryObj) {
      form.setValue("roomType", selectedCategoryObj.roomType);
    }
  }, [selectedCategoryObj]);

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
          roomCategoryId: values.roomCategoryId,
          numberOfRooms: values.numberOfRooms,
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
  // UI (UNCHANGED)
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
                      {hotels.map(([id, name]: any) => (
                        <SelectItem key={id} value={id}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* CATEGORY */}
            <FormField
              control={form.control}
              name="roomCategoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Room Category *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* ROOM TYPE */}
            <FormField
              control={form.control}
              name="roomType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Room Type</FormLabel>
                  <FormControl>
                    <Input {...field} disabled placeholder="Room Type"/>
                  </FormControl>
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