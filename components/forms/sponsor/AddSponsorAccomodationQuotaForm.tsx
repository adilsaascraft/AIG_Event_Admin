"use client"

import React, { useEffect, useMemo, useState } from "react"
import { z } from "zod"
import { format } from "date-fns"

import {
  useForm,
  zodResolver,
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/lib/imports"

import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SheetClose,
  toast,
  Input,
} from "@/lib/imports"
import { AccomodationQuotaSchema, AccomodationQuotaValues } from "@/validations/sponsorSchema"

/* ================= TYPES ================= */

type RoomType = {
  _id: string
  hotelId: {
    _id: string
    hotelName: string
    checkinTime: string
  }
  availableRooms: number
  checkinDateTime: string
}

type SponsorType = {
  _id: string
  sponsorName: string
}

/* ================= COMPONENT ================= */

export default function AddSponsorAccomodationQuotaForm({
  eventId,
  onSave,
  defaultValues,
}: any) {
  const [loading, setLoading] = useState(false)
  const [dropdownLoading, setDropdownLoading] = useState(true)

  const [sponsors, setSponsors] = useState<SponsorType[]>([])
  const [rooms, setRooms] = useState<RoomType[]>([])

  const [selectedHotelId, setSelectedHotelId] = useState<string>("")
  const [selectedRoom, setSelectedRoom] = useState<RoomType | null>(null)

  const form = useForm<AccomodationQuotaValues>({
    resolver: zodResolver(AccomodationQuotaSchema),
    defaultValues: {
      sponsorId: "",
      quotaId: "",
      numberOfQuota: 1,
      ...defaultValues,
    },
  })

  /* ================= FETCH ================= */

  useEffect(() => {
    const token = localStorage.getItem("token")

    async function fetchData() {
      try {
        setDropdownLoading(true)

        // Sponsors
        const sRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/sponsors/active`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        const sData = await sRes.json()
        setSponsors(sData.data || [])

        // Rooms
        const rRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/add-rooms`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        const rData = await rRes.json()
        setRooms(rData.data || [])
      } catch (err: any) {
        toast.error(err.message)
      } finally {
        setDropdownLoading(false)
      }
    }

    fetchData()
  }, [eventId])

  /* ================= DERIVED ================= */

  // ✅ Unique hotels
  const hotels = useMemo(() => {
    const map = new Map()
    rooms.forEach((r) => {
      if (!map.has(r.hotelId._id)) {
        map.set(r.hotelId._id, r.hotelId)
      }
    })
    return Array.from(map.values())
  }, [rooms])

  // ✅ Dates based on selected hotel
  const hotelDates = useMemo(() => {
    return rooms.filter((r) => r.hotelId._id === selectedHotelId)
  }, [rooms, selectedHotelId])


  useEffect(() => {
    if (!defaultValues || !rooms.length) return

    // find selected room
    const room = rooms.find((r) => r._id === defaultValues.quotaId)

    if (room) {
      setSelectedRoom(room)
      setSelectedHotelId(room.hotelId._id)

      form.setValue("quotaId", room._id)
    }
  }, [defaultValues, rooms])

  /* ================= SUBMIT ================= */

  async function onSubmit(values: AccomodationQuotaValues) {
    try {
      setLoading(true)

      const token = localStorage.getItem("token")

      let url = ""
      let method = ""
      let body: any = {}

      // ✅ EDIT MODE
      if (defaultValues?._id) {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/accomodation-quotas/${defaultValues._id}`
        method = "PUT"

        body = {
          quotaId: values.quotaId,
          numberOfQuota: values.numberOfQuota,
        }
      } else {
        // ✅ CREATE MODE
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/accomodation-quotas`
        method = "POST"

        body = {
          sponsorId: values.sponsorId,
          quotaId: values.quotaId,
          numberOfQuota: values.numberOfQuota,
        }
      }

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.message)

      toast.success(
        defaultValues?._id
          ? "Quota updated successfully"
          : "Quota created successfully"
      )

      onSave(result.data)

      form.reset()
      setSelectedHotelId("")
      setSelectedRoom(null)

    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  /* ================= UI ================= */

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scroll">
        <Form {...form}>
          <form
            id="quota-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 px-3"
          >
            {/* Sponsor */}
            <FormField
              control={form.control}
              name="sponsorId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sponsor *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={dropdownLoading}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue
                          placeholder={dropdownLoading ? "Loading..." : "Select Sponsor"}
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {sponsors.map((s) => (
                        <SelectItem key={s._id} value={s._id}>
                          {s.sponsorName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Hotel (Unique) */}
            <FormItem>
              <FormLabel>Hotel *</FormLabel>
              <Select
                value={selectedHotelId}
                onValueChange={(val) => {
                  setSelectedHotelId(val)
                  setSelectedRoom(null)
                  form.setValue("quotaId", "")
                }}
              >
                <FormControl>
                  <SelectTrigger className="w-full p-3">
                    <SelectValue placeholder="Select Hotel" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {hotels.map((h: any) => (
                    <SelectItem key={h._id} value={h._id}>
                      {h.hotelName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>

            {/* Check-in Date */}
            {selectedHotelId && (
              <FormField
                control={form.control}
                name="quotaId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Check-in Date *</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={(val) => {
                        field.onChange(val)
                        const room = hotelDates.find((r) => r._id === val)
                        setSelectedRoom(room || null)
                      }}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full p-3">
                          <SelectValue placeholder="Select Date" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {hotelDates.map((r) => (
                          <SelectItem key={r._id} value={r._id}>
                            {format(new Date(r.checkinDateTime), "dd/MM/yyyy")} —{" "}
                            {r.hotelId.checkinTime}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Available Rooms */}
            {selectedRoom && (
              <div>
                <FormLabel>Available Rooms</FormLabel>
                <Input value={selectedRoom.availableRooms || 0} disabled />
              </div>
            )}

            {/* Number of Quota */}
            <FormField
              control={form.control}
              name="numberOfQuota"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Number of Quota *</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} placeholder="Enter no. of quota" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </div>

      {/* ✅ YOUR ORIGINAL FOOTER */}
      <div className="sticky bottom-0 left-0 right-0 border-t px-6 py-4 flex justify-between">
        <SheetClose asChild>
          <Button
            type="button"
            variant="outline"
            className="border border-gray-400"
            disabled={loading}
          >
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="quota-form"
          disabled={loading}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          {loading
            ? defaultValues?._id
              ? "Updating..."
              : "Creating..."
            : defaultValues?._id
              ? "Update"
              : "Create"}
        </Button>
      </div>
    </div>
  )
}