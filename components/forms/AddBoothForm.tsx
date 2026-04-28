"use client"

import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"

const boothSchema = z.object({
  floorPlan: z.string().nonempty("Floor plan is required"),
  boothNumber: z.string().nonempty("Booth number is required"),
  boothSize: z.string().nonempty("Booth size is required"),
  category: z.string().nonempty("Booth category is required"),
  status: z.enum(["Available", "Reserved", "Booked", "Inactive"]),
  price: z.coerce.number().optional(),
  notes: z.string().optional(),
})

type BoothFormValues = z.infer<typeof boothSchema>

export default function AddBoothForm() {
  const form = useForm<BoothFormValues>({
    resolver: zodResolver(boothSchema),
    defaultValues: {
      floorPlan: "",
      boothNumber: "",
      boothSize: "",
      category: "",
      status: "Available",
      price: undefined,
      notes: "",
    },
  })

  const onSubmit = (values: BoothFormValues) => {
    console.log("Booth Data:", values)
    // 🔗 API call here to save booth
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 p-4">

       

        {/* Floor Plan */}
        <FormField
          control={form.control}
          name="floorPlan"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Floor Plan</FormLabel>
              <FormControl>
                <Input placeholder="Select floor plan" {...field} />
                {/* Replace with Select if fetching from DB */}
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Booth Number */}
        <FormField
          control={form.control}
          name="boothNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Booth Number / Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. B12" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Booth Size */}
        <FormField
          control={form.control}
          name="boothSize"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Booth Size</FormLabel>
              <FormControl>
                <Input placeholder="e.g. 3m x 3m" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Category */}
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select booth category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="sponsor">Sponsor</SelectItem>
                  <SelectItem value="exhibitor">Exhibitor</SelectItem>
                  <SelectItem value="food">Food Stall</SelectItem>
                  <SelectItem value="info">Info Desk</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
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
                  <SelectItem value="Available">Available</SelectItem>
                  <SelectItem value="Reserved">Reserved</SelectItem>
                  <SelectItem value="Booked">Booked</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Price */}
        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price (Optional)</FormLabel>
              <FormControl>
                <Input type="number" placeholder="Enter price" {...field} />
              </FormControl>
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
                <Textarea placeholder="Additional details..." {...field} />
              </FormControl>
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full">Save Booth</Button>
      </form>
    </Form>
  )
}
