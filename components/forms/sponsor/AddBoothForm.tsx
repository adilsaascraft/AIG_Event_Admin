'use client'

import React, { useEffect, useRef, useState } from 'react'
import { SponsorBoothSchema, SponsorBoothValues } from '@/validations/sponsorSchema'
import { FaUserPlus } from 'react-icons/fa'
import InputWithIcon from '@/components/InputWithIcon'
import {
  zodResolver,
  useForm,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/lib/imports'
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SheetClose,
  toast,
  status,
  stallType,
  Input,
} from '@/lib/imports'
import { getIndianFormattedDate } from '@/lib/formatIndianDate'

type AddBoothFormProps = {
  eventId: string
  defaultValues?: Partial<SponsorBoothValues & { _id: string }>
  onSave?: (entry: SponsorBoothValues & { _id: string }) => void
}

export default function AddBoothForm({ eventId, defaultValues, onSave }: AddBoothFormProps) {
  const [loading, setLoading] = useState(false)
  const [hallOptions, setHallOptions] = useState<{ value: string; label: string }[]>([])
  const boothInputRef = useRef<HTMLInputElement | null>(null);
  const [boothImageName, setBoothImageName] = useState<string | null>(
    defaultValues?.boothImageUpload || null
  );

  const resetBrochure = () => {
    if (defaultValues?.boothImageUpload) {
      form.setValue("boothImageUpload", defaultValues.boothImageUpload, {
        shouldValidate: true,
      });
      setBoothImageName(defaultValues.boothImageUpload);
    } else {
      form.setValue("boothImageUpload", "", { shouldValidate: true });
      setBoothImageName(null);
    }

    if (boothInputRef.current) {
      boothInputRef.current.value = "";
    }
  };

  const handleBoothChange = (files?: FileList) => {
    if (!files || !files[0]) return;

    const file = files[0];

    if (file.type !== "application/pdf") {
      toast.error("Only PDF files are allowed");
      resetBrochure();
      return;
    }

    if (file.size < 1 * 1024) {
      toast.error("File must be at least 1 KB");
      resetBrochure();
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("File must be ≤ 2 MB");
      resetBrochure();
      return;
    }

    setBoothImageName(file.name);
    form.setValue("boothImageUpload", files, { shouldValidate: true });
  };

  // Use explicit SponsorBoothValues generic so all RHF types line up
  const form = useForm<SponsorBoothValues>({
    resolver: zodResolver(SponsorBoothSchema),
    defaultValues: {
      booth: '',
      hallId: '',
      stallType: 'Shell Scheme',
      status: 'Active',
      // use undefined instead of null for initial file value
      boothImageUpload: defaultValues?.boothImageUpload || "",
      ...defaultValues,
    },
  })

  // Fetch halls dynamically
  useEffect(() => {
    const fetchHalls = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) throw new Error('Unauthorized! Token not found.')

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/halls/active`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        const result = await res.json()
        console.log('✅ Halls API result:', result)

        const formattedHalls =
          result?.data?.map((hall: any) => ({
            value: hall._id,
            label: hall.hallName,
          })) || []

        setHallOptions(formattedHalls)
      } catch (err: any) {
        console.error(err)
        toast.error(err?.message || 'Failed to load halls ❌')
      }
    }

    if (eventId) fetchHalls()
  }, [eventId])

  // Reset form on defaultValues change
  useEffect(() => {
    if (defaultValues) {
      // reset with the provided defaults
      form.reset({
        ...form.getValues(),
        ...defaultValues,
      } as Partial<SponsorBoothValues>)
    } else {
      // ensure status default
      form.reset({ ...form.getValues(), status: 'Active' } as Partial<SponsorBoothValues>)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues])

  async function onSubmit(data: SponsorBoothValues) {
  try {
    setLoading(true)

    const token = localStorage.getItem("token")

    if (!token) {
      throw new Error("Unauthorized! Token not found.")
    }

    const formData = new FormData()

    // Append all fields dynamically
    Object.entries(data).forEach(([key, value]) => {
      if (!value) return

      // Handle dates
      if (value instanceof Date) {
        formData.append(key, value.toISOString())
        return
      }

      // Handle file upload
      if (key === "boothImageUpload") {
        if (value instanceof FileList) {
          if (value.length > 0) {
            formData.append("boothImageUpload", value[0])
          }
        } else if (
          value instanceof File ||
          value instanceof Blob
        ) {
          formData.append("boothImageUpload", value)
        }

        return
      }

      // Handle normal fields
      formData.append(key, String(value))
    })

    // Debug FormData
    for (const [k, v] of formData.entries()) {
      console.log("FormData:", k, v)
    }

    let url = ""
    let method: "POST" | "PUT" = "POST"

    // Update
    if (defaultValues?._id) {
      url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/booths/${defaultValues._id}`

      method = "PUT"
    }

    // Create
    else {
      url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/booths`

      method = "POST"
    }

    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        // Don't set Content-Type manually
      },
      body: formData,
    })

    const result = await res.json()

    if (!res.ok) {
      throw new Error(
        result?.message || "Server Error"
      )
    }

    toast.success(
      defaultValues?._id
        ? "Booth has been updated successfully!"
        : "Booth has been created successfully!",
      {
        description: getIndianFormattedDate(),
      }
    )

    if (onSave) {
      onSave(result.data)
    }

    form.reset()
  } catch (err: any) {
    console.error("❌ Error submitting booth:", err)

    toast.error(
      err?.message || "Something went wrong ❌"
    )
  } finally {
    setLoading(false)
  }
}

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scroll">
        {/* Spread the RHF methods into the UI Form wrapper */}
        <Form {...form}>
          <form id="booth-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 px-3">
            {/* Booth Name */}
            <FormField
              control={form.control}
              name="booth"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Booth Name / Number *</FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} placeholder="Type booth plan name / number" icon={<FaUserPlus />} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Hall Dropdown (Dynamic) */}
            <FormField
              control={form.control}
              name="hallId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hall Name *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select hall" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {hallOptions.length > 0 ? (
                        hallOptions.map((h) => (
                          <SelectItem key={h.value} value={h.value}>
                            {h.label}
                          </SelectItem>
                        ))
                      ) : (
                        <div className="p-2 text-sm text-gray-500">No halls found</div>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Stall Type */}
            <FormField
              control={form.control}
              name="stallType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Stall Type *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select stall type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {stallType.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="boothImageUpload"
              render={() => (
                <FormItem>
                  <FormLabel>Upload Floor Plan  (PDF only)</FormLabel>

                  <Input
                    ref={boothInputRef}
                    type="file"
                    accept="application/pdf"
                    onChange={(e) =>
                      handleBoothChange(e.target.files || undefined)
                    }
                  />

                  <p className="text-xs text-gray-500 mt-1">
                    PDF only · Min 1KB · Max 2MB
                  </p>

                  {boothImageName && (
                    <div className="mt-2 text-sm text-green-600">
                      {typeof boothImageName === "string"
                        ? boothImageName.split("/").pop()
                        : boothImageName}
                    </div>
                  )}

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
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {status.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            
          </form>
        </Form>
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 left-0 right-0 border-t px-6 py-4 flex justify-between">
        <SheetClose asChild>
          <Button type="button" variant="outline" className="border border-gray-400" disabled={loading}>
            Close
          </Button>
        </SheetClose>

        <Button type="submit" form="booth-form" disabled={loading} className="bg-sky-800 text-white hover:bg-sky-900">
          {loading ? (defaultValues?._id ? 'Updating...' : 'Creating...') : defaultValues?._id ? 'Update' : 'Create'}
        </Button>
      </div>
    </div>
  )
}
