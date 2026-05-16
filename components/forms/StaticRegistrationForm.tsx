"use client";

import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { UseFormReturn } from "react-hook-form";
import { EventRegistrationFormValues } from "@/validations/registrationSchema";
import { prefix } from "@/lib/constants";

interface Props {
  form: UseFormReturn<EventRegistrationFormValues>;
  mode?: "create" | "edit";
  disableEmail?: boolean;
}

export default function StaticRegistrationForm({
  form,
  mode,
  disableEmail,
}: Props) {
  const mciRegistered = form.watch("mciRegistered");
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Prefix */}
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

      {/* Full Name */}
      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>
              Full Name * (As to appear on badge & certificate)
            </FormLabel>
            <FormControl>
              <Input placeholder="Enter full name" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Email */}
      <FormField
        control={form.control}
        name="email"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Email ID *</FormLabel>
            <FormControl>
              <Input
                type="email"
                {...field}
                readOnly={disableEmail || mode === 'edit'}
                disabled={disableEmail || mode === 'edit'}
                className={
                  disableEmail || mode === 'edit'
                    ? 'bg-gray-100 border-gray-300 text-gray-600 cursor-not-allowed'
                    : ''
                }
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Mobile */}
      <FormField
        control={form.control}
        name="mobile"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mobile No. *</FormLabel>
            <FormControl>
              <Input type="tel" placeholder="Enter phone number" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Affiliation */}
      <FormField
        control={form.control}
        name="affiliation"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Affiliation *</FormLabel>
            <FormControl>
              <Input placeholder="Enter affiliation" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Designation */}
      <FormField
        control={form.control}
        name="designation"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Designation *</FormLabel>
            <FormControl>
              <Input placeholder="Enter designation" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Department */}
      <FormField
        control={form.control}
        name="department"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Department</FormLabel>
            <FormControl>
              <Input placeholder="Enter department" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* MCI Registered */}
      <FormField
        control={form.control}
        name="mciRegistered"
        render={({ field }) => (
          <FormItem>
            <FormLabel>MCI Registered?</FormLabel>
            <FormControl>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger className="w-full p-3">
                  <SelectValue placeholder="Select option" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                </SelectContent>
              </Select>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {mciRegistered === 'yes' && (
        <>
          {/* MCI Number */}
          <FormField
            control={form.control}
            name="mciNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>MCI Number</FormLabel>
                <FormControl>
                  <Input placeholder="Enter MCI Number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* MCI State */}
          <FormField
            control={form.control}
            name="mciState"
            render={({ field }) => (
              <FormItem>
                <FormLabel>MCI State</FormLabel>
                <FormControl>
                  <Input placeholder="Enter MCI State" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      )}

      {/* Gender */}
      <FormField
        control={form.control}
        name="gender"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Gender *</FormLabel>
            <FormControl>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger className="w-full p-3">
                  <SelectValue placeholder="Select Gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Address */}
      <FormField
        control={form.control}
        name="address"
        render={({ field }) => (
          <FormItem className="md:col-span-2">
            <FormLabel>Primary Address *</FormLabel>
            <FormControl>
              <Textarea placeholder="Enter address" {...field} />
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
              <Input placeholder="Enter country" {...field} />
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
            <FormLabel>State *</FormLabel>

            <FormControl>
              <Input
                placeholder="Enter state"
                {...field}
                onChange={(e) => {
                  let value = e.target.value

                  // Remove leading spaces only
                  value = value.replace(/^\s+/, '')

                  // Allow only single spaces between words
                  value = value.replace(/\s{2,}/g, ' ')

                  // Capitalize each word
                  value = value.replace(
                    /\b\w+/g,
                    (word) =>
                      word.charAt(0).toUpperCase() +
                      word.slice(1).toLowerCase(),
                  )

                  field.onChange(value)
                }}
                onBlur={(e) => {
                  // Remove trailing spaces only when leaving input
                  field.onChange(e.target.value.trim())
                }}
              />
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
              <Input placeholder="Enter city" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Pincode */}
      <FormField
        control={form.control}
        name="pincode"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Postal Code *</FormLabel>
            <FormControl>
              <Input
                {...field}
                inputMode="numeric"
                maxLength={10}
                onChange={(e) =>
                  field.onChange(e.target.value.replace(/\D/g, ''))
                }
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}
