'use client'

import React, { useEffect, useState } from 'react'
import { OrganizerFormSchema, OrganizerFormValues } from '@/validations/talkSchema'
import { z } from 'zod'
import { FaFile } from "react-icons/fa";
import InputWithIcon from "@/components/InputWithIcon";
import { CustomDurationPicker } from "@/components/CustomDurationPicker"
import { CustomTimePicker } from "@/components/CustomTimePicker"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  zodResolver,
  useForm,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  hall,
  track,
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
} from '@/lib/imports'
import { getIndianFormattedDate } from '@/lib/formatIndianDate';
import RichTextEditor from '../RichTextEditor';


const sessionsType = [
  {
    value: "session1",
    label: "Breakfast",
  },
  {
    value: "session2",
    label: "Keynote",
  },
  {
    value: "session3",
    label: "Lunch",
  },
  
]


type AddOrganizerFormProps = {
  defaultValues?: Partial<OrganizerFormValues>
  onSave: (entry: OrganizerFormValues & { _id: string }) => void
}

export default function AddOrganizerForm({ defaultValues, onSave }: AddOrganizerFormProps) {
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = React.useState(false)
  const [hallTBA, setHallTBA] = useState(false)
  const [trackTBA, setTrackTBA] = useState(false)

  const form = useForm<OrganizerFormValues>({
    resolver: zodResolver(OrganizerFormSchema),
    defaultValues: {
      sessions: '',
      organizerName: '',
      contactPersonName: '',
      contactPersonEmail: '',
      contactPersonMobile: '',
      hall: '',
      track:'',
      description: '',
      startTime: '',
      startDurationHr: '',
      startDurationMin: '',
      endTime: '',
      endDurationHr: '',
      endDurationMin: '',
      ...defaultValues,
    },
  })

  useEffect(() => {
    if (defaultValues) {
      form.reset(defaultValues)
    } else {
      form.reset({ ...form.getValues(), status: 'Active' })
    }
  }, [defaultValues, form])

  async function onSubmit(data: z.infer<typeof OrganizerFormSchema>) {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')

      let res
      if (defaultValues?._id) {
        res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/organizers/${defaultValues._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(data),
        })
      } else {
        res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/organizers`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ ...data, status: 'Active' }),
        })
      }

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || 'Failed to save organizer')

      toast(defaultValues?._id ? 'Organizer has been updated successfully!' : 'Organizer has been created successfully!', {
        description: getIndianFormattedDate(),
      })

      onSave?.(result.data)
      form.reset()
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong ❌')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex-1 overflow-y-auto custom-scroll">
        <Form {...form}>
          <form
            id="organizer-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pr-3 pl-3 mb-24"
          >
            {/* Sessions Dropdown */}
    <FormField
      control={form.control}
      name="sessions"
      render={({ field }) => (
        <FormItem className="w-full">
          <FormLabel>Session Type</FormLabel>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  variant="outline"
                  role="combobox"
                  className={cn(
                    "w-full justify-between",
                    !field.value && "text-muted-foreground"
                  )}
                >
                  {field.value
                    ? sessionsType.find(
                        (session) => session.value === field.value
                      )?.label
                    : "Select session"}
                  <ChevronsUpDown className="opacity-50" />
                </Button>
              </FormControl>
            </PopoverTrigger>

            <PopoverContent className="w-full p-0">
              <Command>
                <CommandInput
                  placeholder="Search session type..."
                  className="h-9"
                />
                <CommandList>
                  <CommandEmpty>No session type found.</CommandEmpty>
                  <CommandGroup>
                    {sessionsType.map((session) => (
                      <CommandItem
                        key={session.value}
                        value={session.label}
                        onSelect={() => {
                          form.setValue("sessions", session.value)
                          setOpen(false) // ✅ close popover automatically
                        }}
                      >
                        {session.label}
                        <Check
                          className={cn(
                            "ml-auto",
                            session.value === field.value
                              ? "opacity-100"
                              : "opacity-0"
                          )}
                        />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          <FormMessage />
        </FormItem>
      )}
    />



        
            <FormField
              control={form.control}
              name="organizerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title *</FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} placeholder="Type a title" icon={<FaFile />} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            
            <FormField
              control={form.control}
              name="contactPersonName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Day </FormLabel>
                  <FormControl>
                    <InputWithIcon {...field} placeholder="Type event day eg. Day-1 26 September 2026" icon={<FaFile />} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />


            

            {/* Time & Duration Section */}
{/* Time & Duration Section */}
<div className="space-y-6 mt-4">
  <div className="flex flex-col md:flex-row md:items-end gap-4">
    <div className="w-full md:w-1/2">
      <CustomTimePicker name="startTime" label="Start Time" />
    </div>
    <div className="w-full md:w-1/2">
      <CustomDurationPicker name="startDuration" label="Duration" />
    </div>
  </div>

  <div className="flex flex-col md:flex-row md:items-end gap-4">
    <div className="w-full md:w-1/2">
      <CustomTimePicker name="endTime" label="End Time" />
    </div>
    <div className="w-full md:w-1/2">
      <CustomDurationPicker name="endDuration" label="Duration" />
    </div>
  </div>
</div>



            {/* Hall Dropdown */}
      <FormField
        control={form.control}
        name="hall"
        render={({ field }) => (
          <FormItem className="w-full">
            <FormLabel>Hall</FormLabel>
            <Select
              onValueChange={field.onChange}
              defaultValue={field.value}
              disabled={hallTBA} // ✅ disable if checkbox checked
            >
              <FormControl>
                <SelectTrigger className="w-full p-3">
                  <SelectValue placeholder="Select hall" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {hall.map((s: any) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* To Be Announced Checkbox */}
            <div className="flex items-center gap-2 mt-2">
              <Checkbox
                id="hall-tba"
                checked={hallTBA}
                onCheckedChange={(checked) => {
                  setHallTBA(!!checked)
                  if (checked) form.setValue("hall", "To be announced")
                  else form.setValue("hall", "")
                }}
              />
              <label
                htmlFor="hall-tba"
                className="text-sm text-muted-foreground"
              >
                To be announced
              </label>
            </div>

            <FormMessage />
          </FormItem>
        )}
      />

      {/* Track Dropdown */}
      <FormField
        control={form.control}
        name="track"
        render={({ field }) => (
          <FormItem className="w-full">
            <FormLabel>Track</FormLabel>
            <Select
              onValueChange={field.onChange}
              defaultValue={field.value}
              disabled={trackTBA} // ✅ disable if checkbox checked
            >
              <FormControl>
                <SelectTrigger className="w-full p-3">
                  <SelectValue placeholder="Select track" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {track.map((s: any) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* To Be Announced Checkbox */}
            <div className="flex items-center gap-2 mt-2">
              <Checkbox
                id="track-tba"
                checked={trackTBA}
                onCheckedChange={(checked) => {
                  setTrackTBA(!!checked)
                  if (checked) form.setValue("track", "To be announced")
                  else form.setValue("track", "")
                }}
              />
              <label
                htmlFor="track-tba"
                className="text-sm text-muted-foreground"
              >
                To be announced
              </label>
            </div>

            <FormMessage />
          </FormItem>
        )}
      />





            {/* Description (Rich Text Editor) */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <RichTextEditor
                      value={field.value || ''}
                      onChange={field.onChange}
                      placeholder="Write something..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 left-0 right-0 border-t px-6 py-4 flex justify-between bg-background">
        <SheetClose asChild>
          <Button type="button" variant="outline" className="border border-gray-400" disabled={loading}>
            Close
          </Button>
        </SheetClose>

        <Button
          type="submit"
          form="organizer-form"
          disabled={loading}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          {loading
            ? defaultValues?._id
              ? 'Updating...'
              : 'Creating...'
            : defaultValues?._id
            ? 'Update'
            : 'Create'}
        </Button>
      </div>
    </div>
  )
}
