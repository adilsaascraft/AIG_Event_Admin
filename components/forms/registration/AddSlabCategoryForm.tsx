
'use client'

import { useState } from 'react'
import { SlabSchema } from '@/validations/registrationSchema'
import { z } from 'zod'
import { FaUserPlus } from 'react-icons/fa'
import InputWithIcon from '@/components/InputWithIcon'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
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
  SheetClose,
  toast,
  status,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/lib/imports'
import { CalendarIcon, X, Plus } from 'lucide-react'
import { getIndianFormattedDate } from '@/lib/formatIndianDate'
import { DateTimePicker } from '@/components/DateTimePicker'



type AddSlabFormProps = {
  eventId: string
  defaultValues?: Partial<z.infer<typeof SlabSchema> & { _id: string }>
  onSave: (entry: z.infer<typeof SlabSchema> & { _id: string }) => void
}

export default function AddSlabCategoryForm({ eventId, defaultValues, onSave }: AddSlabFormProps) {
  const [loading, setLoading] = useState(false)

  // ------------------------------
  // FIELD CREATOR (Matches Schema)
  // ------------------------------
  const createField = (type: string) => {
    const base: any = { id: Date.now(), type, label: "" };

    if (type === "radio" || type === "checkbox") {
      return { ...base, options: [] };
    }

    if (type === "upload") {
      return { ...base, extension: "", options: [] };
    }

    return base; // textbox, date
  };

  // ------------------------------
  // FORM SETUP
  // ------------------------------
  const form = useForm<z.infer<typeof SlabSchema>>({
    resolver: zodResolver(SlabSchema) as any,
    defaultValues: {
      slabName: '',
      amount: undefined,
      AccompanyAmount: undefined,
      // ✅ DATE FIX (IMPORTANT)
    startDateTime: defaultValues?.startDateTime
      ? new Date(defaultValues.startDateTime)
      : undefined,

    endDateTime: defaultValues?.endDateTime
      ? new Date(defaultValues.endDateTime)
      : undefined,
      status: 'Active',
      additionalFields: [],
      ...defaultValues,
    },
  })



  
  // ------------------------------
  // SUBMIT HANDLER
  // ------------------------------
  async function onSubmit(data: z.infer<typeof SlabSchema>) {
    console.log("Submitting data:", data);
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Unauthorized! Token not found.')

      const body = JSON.stringify({
        ...data,
      })

      let url = ''
      let method = ''

      if (defaultValues?._id) {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/slabs/${defaultValues._id}`
        method = "PUT"
      } else {
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/slabs`
        method = "POST"
      }

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body,
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || 'Failed to save slab category')

      toast.success(
        defaultValues?._id
          ? "Slab Category updated successfully!"
          : "Slab Category created successfully!",
        { description: getIndianFormattedDate() }
      )

      onSave(result.data)
      form.reset()
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong ❌')
    } finally {
      setLoading(false)
    }
  }

  // ------------------------------
  // FIELD MANIPULATION FUNCTIONS
  // ------------------------------

  const handleFieldChange = (id: number, key: string, value: any) => {
    const fields = form.getValues("additionalFields") || [];

    const updated = fields.map((f: any) =>
      f.id === id ? { ...f, [key]: value } : f
    );

    form.setValue("additionalFields", updated, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  }

  const addOption = (id: number) => {
    const fields = form.getValues("additionalFields") || [];

    const updated = fields.map((f: any) => {
      if (f.id === id) {
        const newOptions = [...(f.options || []), { id: Date.now(), label: '' }];
        return { ...f, options: newOptions };
      }
      return f;
    });

    form.setValue("additionalFields", updated, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  }

  const removeOption = (fieldId: number, optionId: number) => {
    const fields = form.getValues("additionalFields") || [];

    const updated = fields.map((f: any) => {
      if (f.id === fieldId) {
        return { ...f, options: f.options.filter((opt: any) => opt.id !== optionId) };
      }
      return f;
    });

    form.setValue("additionalFields", updated, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  }

  const handleOptionChange = (fieldId: number, optionId: number, value: string) => {
    const fields = form.getValues("additionalFields") || [];

    const updated = fields.map((f: any) => {
      if (f.id === fieldId) {
        const newOptions = (f.options || []).map((opt: any) =>
          opt.id === optionId ? { ...opt, label: value } : opt
        );
        return { ...f, options: newOptions };
      }
      return f;
    });

    form.setValue("additionalFields", updated, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  }

  // ------------------------------
  // UI JSX
  // ------------------------------
  return (
    <div className="flex flex-col min-h-full">
      <div className="flex-1 overflow-y-auto custom-scroll mb-20">
        <Form {...form}>
          <form id="slab-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 px-3">

            {/* Slab Name */}
            <FormField
              control={form.control}
              name="slabName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slab Category Name *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      placeholder="Delegate, PG Student, "
                      icon={<FaUserPlus />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Amount */}
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slab Amount *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      type="number"
                      placeholder="1000"
                      icon={<FaUserPlus />}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Accompany Amount */}
            <FormField
              control={form.control}
              name="AccompanyAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Accompany Amount *</FormLabel>
                  <FormControl>
                    <InputWithIcon
                      {...field}
                      type="number"
                      placeholder="2000"
                      icon={<FaUserPlus />}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Start & End Dates */}
            <FormField
                            control={form.control}
                            name="startDateTime"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Start Date & Time *</FormLabel>
                                <FormControl>
                                  <DateTimePicker
                                  disabled={false}
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

            <FormField
                           control={form.control}
                           name="endDateTime"
                           render={({ field }) => (
                             <FormItem>
                               <FormLabel>End Date & Time *</FormLabel>
                               <FormControl>
                                 <DateTimePicker
                                 disabled={false}
                                   value={field.value}
                                   onChange={field.onChange}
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
                <FormItem className="w-full">
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select status type" />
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

            {/* Need Additional Info */}
            <FormField
              control={form.control}
              name="needAdditionalInfo"
              render={() => (
                <FormItem className="pt-4">
                  <div className="flex items-center justify-between">
                    <FormLabel className="text-md font-medium">
                      Need Additional Information?
                    </FormLabel>

                    <Switch
                      checked={form.watch("needAdditionalInfo")}
                      onCheckedChange={(checked) => {
                        form.setValue("needAdditionalInfo", checked)
                        if (!checked) form.setValue("additionalFields", [])
                      }}
                    />
                  </div>

                  {/* Conditional UI */}
                  {form.watch("needAdditionalInfo") && (
                    <div className="mt-4 space-y-4 border rounded-lg p-4">
                      <p className="text-sm font-medium text-muted-foreground">
                        Select the field types you want to include:
                      </p>

                      {/* Grid of field types */}
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {[
                          { type: "textbox", label: "Textbox", icon: <FaUserPlus /> },
                          { type: "upload", label: "Upload File", icon: <CalendarIcon /> },
                          { type: "radio", label: "Radio Button", icon: <Plus /> },
                          { type: "checkbox", label: "Checkbox", icon: <X /> },
                          { type: "date", label: "Date Picker", icon: <CalendarIcon /> },
                        ].map(({ type, label, icon }) => {
                          const selected = (form.watch("additionalFields") || []).some(
                            (f: any) => f.type === type
                          )

                          return (
                            <div
                              key={type}
                              className={`flex items-center gap-2 border rounded-md px-3 py-2 cursor-pointer transition ${selected
                                  ? "border-sky-600 bg-sky-50"
                                  : "border-sky-200 hover:border-sky-400"
                                }`}
                            >
                              <Checkbox
                                checked={selected}
                                onCheckedChange={(checked) => {
                                  const current = form.getValues("additionalFields") || []
                                  if (checked) {
                                    const newField = createField(type)
                                    form.setValue("additionalFields", [...current, newField], { shouldValidate: true, shouldDirty: true })
                                  } else {
                                    form.setValue(
                                      "additionalFields",
                                      current.filter((f: any) => f.type !== type),
                                      { shouldValidate: true, shouldDirty: true }
                                    )
                                  }
                                }}
                              />
                              {icon}
                              <span className="text-sm">{label}</span>
                            </div>
                          )
                        })}
                      </div>

                      {/* Dynamic Fields */}
                      <div className="mt-4 space-y-4">
                        {(form.watch("additionalFields") || []).map((field: any) => (
                          <div
                            key={field.id}
                            className="border rounded-md p-3 relative bg-white shadow-sm"
                          >
                            {/* Remove Field */}
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="absolute top-2 right-2 h-6 w-6"
                              onClick={() =>
                                form.setValue(
                                  "additionalFields",
                                  (form.getValues("additionalFields") || []).filter(
                                    (f: any) => f.id !== field.id
                                  ),
                                  { shouldValidate: true, shouldDirty: true }
                                )
                              }
                            >
                              <X className="h-4 w-4" />
                            </Button>

                            {/* Textbox */}
                            {field.type === "textbox" && (
                              <div className="space-y-2">
                                <FormLabel>Textbox Label</FormLabel>
                                <Input
                                  placeholder="e.g. What is your name?"
                                  value={field.label || ""}
                                  onChange={(e) =>
                                    handleFieldChange(field.id, "label", e.target.value)
                                  }
                                />
                              </div>
                            )}

                            {/* Upload */}
                            {field.type === "upload" && (
                              <div className="space-y-2">
                                <FormLabel>Upload File Label</FormLabel>
                                <Input
                                  placeholder="e.g. Upload your ID"
                                  value={field.label || ""}
                                  onChange={(e) =>
                                    handleFieldChange(field.id, "label", e.target.value)
                                  }
                                />

                                <FormLabel>File Type</FormLabel>
                                <select
                                  className="w-full border rounded-md p-2 text-sm"
                                  value={field.extension || ""}
                                  onChange={(e) =>
                                    handleFieldChange(field.id, "extension", e.target.value)
                                  }
                                >
                                  <option value="">Select file type</option>
                                  <option value="pdf">.pdf</option>
                                  <option value="jpg">.jpg</option>
                                  <option value="png">.png</option>
                                  <option value="docx">.docx</option>
                                  <option value="xlsx">.xlsx</option>
                                </select>
                              </div>
                            )}

                            {/* Radio */}
                            {field.type === "radio" && (
                              <div className="space-y-2">
                                <FormLabel>Radio Label</FormLabel>
                                <Input
                                  placeholder="e.g. Select one"
                                  value={field.label || ""}
                                  onChange={(e) =>
                                    handleFieldChange(field.id, "label", e.target.value)
                                  }
                                />

                                <RadioGroup>
                                  {(field.options || []).map((opt: any) => (
                                    <div key={opt.id} className="flex items-center space-x-2">
                                      <RadioGroupItem disabled value={opt.label} />
                                      <Input
                                        className="w-full"
                                        placeholder="Option label"
                                        value={opt.label}
                                        onChange={(e) =>
                                          handleOptionChange(field.id, opt.id, e.target.value)
                                        }
                                      />
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => removeOption(field.id, opt.id)}
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  ))}
                                </RadioGroup>

                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="bg-sky-800 text-white"
                                  onClick={() => addOption(field.id)}
                                >
                                  <Plus className="h-4 w-4 mr-1" /> Add Option
                                </Button>
                              </div>
                            )}

                            {/* Checkbox */}
                            {field.type === "checkbox" && (
                              <div className="space-y-2">
                                <FormLabel>Checkbox Label</FormLabel>
                                <Input
                                  placeholder="e.g. Select applicable"
                                  value={field.label || ""}
                                  onChange={(e) =>
                                    handleFieldChange(field.id, "label", e.target.value)
                                  }
                                />

                                {(field.options || []).map((opt: any) => (
                                  <div key={opt.id} className="flex items-center space-x-2">
                                    <Checkbox disabled />
                                    <Input
                                      className="w-full"
                                      placeholder="Type checkbox label"
                                      value={opt.label}
                                      onChange={(e) =>
                                        handleOptionChange(field.id, opt.id, e.target.value)
                                      }
                                    />
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => removeOption(field.id, opt.id)}
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </div>
                                ))}

                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="bg-sky-800 text-white"
                                  onClick={() => addOption(field.id)}
                                >
                                  <Plus className="h-4 w-4 mr-1" /> Add Checkbox
                                </Button>
                              </div>
                            )}

                            {/* Date Field */}
                            {field.type === "date" && (
                              <div className="space-y-2">
                                <FormLabel>Date Picker Label</FormLabel>
                                <Input
                                  placeholder="e.g. Select date"
                                  value={field.label || ""}
                                  onChange={(e) =>
                                    handleFieldChange(field.id, "label", e.target.value)
                                  }
                                />
                                <Button
                                  variant="outline"
                                  className="w-full opacity-60 cursor-not-allowed"
                                  disabled
                                >
                                  Select Date
                                  <CalendarIcon className="ml-auto h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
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

        <Button
          type="submit"
          form="slab-form"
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
