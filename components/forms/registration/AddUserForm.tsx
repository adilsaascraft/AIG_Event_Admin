'use client'

import { useState, memo } from 'react'
import { UserFormSchema, UserFormValues } from '@/validations/registrationSchema'
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaUniversity,
  FaIdBadge,
  FaUserTie
} from "react-icons/fa"
import { departments} from "@/data/departmentsData";
import {medicalCouncils} from "@/data/councilData";
import InputWithIcon from "@/components/InputWithIcon"

import {
  zodResolver,
  useForm,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  prefix,
  Input,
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

import { fetchClient } from "@/lib/fetchClient"
import { getIndianFormattedDate } from '@/lib/formatIndianDate'
import { useWatch } from 'react-hook-form'
import { countries, states } from '@/data/locationData';

/* =========================
   🔁 Reusable Components
========================= */

const TextField = memo(({ control, name, label, icon, placeholder, ...props }: any) => (
  <FormField
    control={control}
    name={name}
    render={({ field }: any) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Input
            {...field}
            icon={icon}
            placeholder={placeholder || 'Enter value'}
            {...props}
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
))

const SelectField = memo(({ control, name, label, options }: any) => (
  <FormField
    control={control}
    name={name}
    render={({ field }: any) => (
      <FormItem className="col-span-1 md:col-span-2">
        <FormLabel>{label}</FormLabel>
        <Select onValueChange={field.onChange} defaultValue={field.value}>
          <FormControl>
            <SelectTrigger className="w-full p-3">
              <SelectValue placeholder={`Select ${label}`} />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            {options.map((opt: any) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />
))

/* =========================
   🚀 Main Component
========================= */

type AddUserFormProps = {
  defaultValues?: UserFormValues & { _id?: string }
  onSave: (formData: UserFormValues & { _id?: string }) => Promise<void>
}

export default function AddUserForm({ defaultValues, onSave }: AddUserFormProps) {
  const [loading, setLoading] = useState(false)
  const isEditMode = !!defaultValues?._id
  const form = useForm<UserFormValues>({
    resolver: zodResolver(UserFormSchema),
    defaultValues: defaultValues || {
      prefix: "Dr",
      name: "",
      affiliation: "",
      designation: "",
      email: "",
      mobile: "",
      mciRegistered: "no",
      mciNumber: "",
      mciState: "",
      department: "",
      gender: "",
      address: "",
      country: "",
      state: "",
      city: "",
      pincode: "",
    },
  })

  const selectedCountry = form.watch("country");

  // ✅ Optimized watch
  const mciRegistered = useWatch({
    control: form.control,
    name: "mciRegistered",
  })

  async function onSubmit(data: UserFormValues & { _id?: string }) {
    try {
      setLoading(true)

      const url = isEditMode
        ? `/api/create-user/${defaultValues?._id}`
        : `/api/create-user`

      const method = isEditMode ? "PUT" : "POST"

      const res = await fetchClient(`${process.env.NEXT_PUBLIC_API_URL}${url}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.message)

      toast.success(isEditMode ? "User updated!" : "User created!", {
        description: getIndianFormattedDate(),
      })

      onSave?.({
        ...data,
        _id: result.user?._id || result.user?.id,
      })

      form.reset()
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col min-h-full">
      <div className="flex-1 overflow-y-auto custom-scroll mb-20">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3"
          >
            {/* Prefix */}
                        <FormField
                          control={form.control}
                          name="prefix"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Prefix *</FormLabel>
                              <FormControl>
                                <Select onValueChange={field.onChange} value={field.value || "Dr"}>
                                  <SelectTrigger className="w-full p-3">
                                    <SelectValue placeholder="Select Prefix" />
                                  </SelectTrigger>
            
                                  <SelectContent>
                                    {prefix.map((item) => (
                                      <SelectItem key={item.value} value={item.value}>
                                        {item.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

            {/* Name */}
            <TextField control={form.control} name="name" label="Full Name *" icon={<FaUser />} placeholder="Type full name" />

            {/* Email */}
            <TextField control={form.control} name="email" label="Email *" icon={<FaEnvelope />} placeholder="Type valid email address" />

            {/* Mobile */}
            <TextField control={form.control} name="mobile" label="Mobile *" icon={<FaPhone />} placeholder="Type valid mobile number" maxLength={10}
              onInput={(e: any) => {
                e.currentTarget.value = e.currentTarget.value.replace(/\D/g, "").slice(0, 10)
              }}
            />

            {/* Gender */}
            <SelectField control={form.control} name="gender" label="Gender *"
              options={[
                { label: "Male", value: "Male" },
                { label: "Female", value: "Female" },
                { label: "Other", value: "Other" },
              ]}
            />

          {/* Affiliation */}
            <TextField control={form.control} name="affiliation" label="Affiliation *" icon={<FaUniversity />} placeholder="hospital, clinic, or medical institution" />

          {/* Designation */}
            <TextField control={form.control} name="designation" label="Designation *" icon={<FaUserTie />} placeholder="Doctor, Surgeon, Consultant, Nurse" />

            {/* Department */}
            <SelectField control={form.control} name="department" label="Department *" options={departments} />

            {/* MCI */}
            <SelectField
              control={form.control}
              name="mciRegistered"
              label="State Medical Council Registration Number *"
              options={[
                { label: "Yes", value: "yes" },
                { label: "No", value: "no" },
              ]}
            />

            {/* Conditional MCI */}
            {mciRegistered === "yes" && (
              <>
                <SelectField control={form.control} name="mciState" label="MCI Registration State *" options={medicalCouncils} />
                <TextField control={form.control} name="mciNumber" label="MCI Registration Number *" placeholder="Type MCI Registration Number" />
              </>
            )}

            {/* Address */}
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="col-span-1 md:col-span-2">
                  <FormLabel>Address *</FormLabel>
                  <FormControl>
                    <textarea {...field} className="w-full border rounded p-2" placeholder="Full Address"/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Country */}
                        <FormField
                          control={form.control}
                          name="country"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Country *</FormLabel>
                        
                              <FormControl>
                                <Select
                                  value={field.value}
                                  onValueChange={(value) => {
                                    field.onChange(value);
                        
                                    // Reset state when country changes
                                    form.setValue("state", "");
                                  }}
                                >
                                  <SelectTrigger className="w-full p-3">
                                    <SelectValue placeholder="Select Country" />
                                  </SelectTrigger>
                        
                                  <SelectContent className="max-h-72">
                                    {countries.map((country) => (
                                      <SelectItem
                                        key={country.value}
                                        value={country.value}
                                      >
                                        {country.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </FormControl>
                        
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* State */}
                        <FormField
                          control={form.control}
                          name="state"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                {selectedCountry === "India"
                                  ? "State *"
                                  : "State / Province *"}
                              </FormLabel>
                        
                              <FormControl>
                                {selectedCountry === "India" ? (
                                  <Select
                                    value={field.value}
                                    onValueChange={field.onChange}
                                  >
                                    <SelectTrigger className="w-full p-3">
                                      <SelectValue placeholder="Select State" />
                                    </SelectTrigger>
                        
                                    <SelectContent className="max-h-72">
                                      {states.India.map((state) => (
                                        <SelectItem
                                          key={state.value}
                                          value={state.value}
                                        >
                                          {state.label}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                ) : (
                                  <Input
                                    placeholder="Enter State / Province"
                                    {...field}
                                    onChange={(e) => {
                                      let value = e.target.value;
                        
                                      value = value.replace(/^\s+/, "");
                                      value = value.replace(/\s{2,}/g, " ");
                        
                                      value = value.replace(
                                        /\b\w+/g,
                                        (word) =>
                                          word.charAt(0).toUpperCase() +
                                          word.slice(1).toLowerCase()
                                      );
                        
                                      field.onChange(value);
                                    }}
                                    onBlur={(e) => {
                                      field.onChange(e.target.value.trim());
                                    }}
                                  />
                                )}
                              </FormControl>
                        
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* City */}
                        <FormField
                          control={form.control}
                          name="city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>City *</FormLabel>
                        
                              <FormControl>
                                <Input
                                  placeholder="Enter city"
                                  {...field}
                                  onChange={(e) => {
                                    let value = e.target.value;
                        
                                    value = value.replace(/^\s+/, "");
                                    value = value.replace(/\s{2,}/g, " ");
                        
                                    value = value.replace(
                                      /\b\w+/g,
                                      (word) =>
                                        word.charAt(0).toUpperCase() +
                                        word.slice(1).toLowerCase()
                                    );
                        
                                    field.onChange(value);
                                  }}
                                  onBlur={(e) => {
                                    field.onChange(e.target.value.trim());
                                  }}
                                />
                              </FormControl>
                        
                              <FormMessage />
                            </FormItem>
                          )}
                        />

            {/* Pincode */}
            <TextField control={form.control} name="pincode" label="Pincode *" maxLength={6}  placeholder="Type Postal Code"/>

          </form>
        </Form>
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 border-t px-6 py-4 flex justify-between">
        <SheetClose asChild>
          <Button variant="outline">Close</Button>
        </SheetClose>

        <Button
          type="submit"
          onClick={form.handleSubmit(onSubmit)}
          disabled={loading}
          className="bg-sky-800 hover:bg-sky-900 text-white"
        >
          {loading ? (isEditMode ? "Updating..." : "Creating...") : isEditMode ? "Update" : "Create"}
        </Button>
      </div>
    </div>
  )
}