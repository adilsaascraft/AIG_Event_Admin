"use client"

import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"

const floorPlanSchema = z.object({
  floorName: z.string().nonempty("Floor name is required"),
  description: z.string().optional(),
  floorPlanFile: z
    .any()
    .refine((file) => file?.length > 0, "Floor plan file is required"),
  status: z.enum(["Active", "Inactive"]),
})

type FloorPlanFormValues = z.infer<typeof floorPlanSchema>

export default function AddFloorPlanForm() {
  const form = useForm<FloorPlanFormValues>({
    resolver: zodResolver(floorPlanSchema),
    defaultValues: {
      floorName: "",
      description: "",
      floorPlanFile: undefined,
      status: "Active",
    },
  })

  const onSubmit = (values: FloorPlanFormValues) => {
    console.log("Floor Plan Data:", values)
    // 🔗 handle API call (upload file + save metadata)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 p-4">

        {/* Floor Name */}
        <FormField
          control={form.control}
          name="floorName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Floor Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Ground Floor, Exhibition Hall A" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Enter floor details..." {...field} />
              </FormControl>
            </FormItem>
          )}
        />

        {/* Floor Plan File */}
        <FormField
          control={form.control}
          name="floorPlanFile"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Upload Floor Plan</FormLabel>
              <FormControl>
                <Input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf,.svg"
                  onChange={(e) => field.onChange(e.target.files)}
                />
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

        <Button type="submit" className="w-full">Save Floor Plan</Button>
      </form>
    </Form>
  )
}
