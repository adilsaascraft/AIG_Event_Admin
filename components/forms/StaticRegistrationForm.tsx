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
import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { EventRegistrationFormValues } from "@/validations/registrationSchema";
import { prefix } from "@/lib/constants";
import { countries, states } from "@/data/locationData";
import { useEffect } from "react";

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

  const { data: cardProfilesData } = useSWR(
  `${process.env.NEXT_PUBLIC_API_URL}/api/card-profiles/active`,
  fetcher
);
const cardProfiles = cardProfilesData?.data || [];

  const mciRegistered = form.watch("mciRegistered");
  const selectedCountry = form.watch("country");

  useEffect(() => {
  if (!cardProfiles.length) return;

  const delegateProfile = cardProfiles.find(
    (item: any) =>
      item.CardProfileName === "Delegate"
  );

  // Only set default if empty
  if (
    delegateProfile &&
    !form.getValues("cardProfileId")
  ) {
    form.setValue(
      "cardProfileId",
      delegateProfile._id
    );
  }
}, [cardProfiles, form]);


  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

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

      {/* Card Profile */}
<FormField
  control={form.control}
  name="cardProfileId"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Badge Profile *</FormLabel>

      <FormControl>
        <Select
          value={field.value}
          onValueChange={field.onChange}
        >
          <SelectTrigger className="w-full p-3">
            <SelectValue placeholder="Select Card Profile" />
          </SelectTrigger>

          <SelectContent>
            {cardProfiles
              .sort(
                (a: any, b: any) =>
                  new Date(a.createdAt).getTime() -
                  new Date(b.createdAt).getTime()
              )
              .map((profile: any) => (
                <SelectItem
                  key={profile._id}
                  value={profile._id}
                >
                  {profile.CardProfileName}
                </SelectItem>
              ))}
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
