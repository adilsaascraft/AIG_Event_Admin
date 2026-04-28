"use client"

import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"

const travelQuotaSchema = z.object({
  event: z.string().nonempty("Event is required"),
  travelMode: z.string().nonempty("Travel mode is required"),
  route: z.string().nonempty("Route / Destination is required"),
  quotaLimit: z.coerce.number().min(1, "Quota must be at least 1"),
  startDate: z.string().nonempty("Start date required"),
  endDate: z.string().nonempty("End date required"),
  status: z.enum(["Active", "Inactive"]),
  notes: z.string().optional(),
})

type TravelQuotaFormValues = z.infer<typeof travelQuotaSchema>

export default function TravelQuotaForm() {
  const form = useForm<TravelQuotaFormValues>({
    resolver: zodResolver(travelQuotaSchema),
    defaultValues: {
      event: "",
      travelMode: "",
      route: "",
      quotaLimit: 0,
      startDate: "",
      endDate: "",
      status: "Active",
      notes: "",
    },
  })

  const onSubmit = (values: TravelQuotaFormValues) => {
    console.log("Travel Quota Data:", values)
    // 🔗 API call here
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 p-4">

        {/* Event */}
        <FormField
          control={form.control}
          name="event"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Event</FormLabel>
              <FormControl>
                <Input placeholder="Enter event name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Travel Mode */}
        <FormField
          control={form.control}
          name="travelMode"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Travel Mode</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select travel mode" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="flight">Flight</SelectItem>
                  <SelectItem value="train">Train</SelectItem>
                  <SelectItem value="bus">Bus</SelectItem>
                  <SelectItem value="taxi">Taxi</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Route */}
        <FormField
          control={form.control}
          name="route"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Route / Destination</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Hyderabad ⇄ Delhi" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Quota Limit */}
        <FormField
          control={form.control}
          name="quotaLimit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Quota Limit</FormLabel>
              <FormControl>
                <Input type="number" placeholder="Enter travel quota" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Start Date */}
        <FormField
          control={form.control}
          name="startDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Start Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* End Date */}
        <FormField
          control={form.control}
          name="endDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>End Date</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Status */}
        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Notes */}
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea placeholder="Additional info..." {...field} />
              </FormControl>
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full">Save Travel Quota</Button>
      </form>
    </Form>
  )
}
