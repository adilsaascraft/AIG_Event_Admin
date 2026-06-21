"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import {
  BulkRegistrationFormSchema,
  BulkRegistrationFormValues,
} from "@/validations/bulkSchema";

import {
  Form,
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

import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { prefix } from "@/lib/constants";
import { countries, states } from "@/data/locationData";

interface Props {
  eventId: string;
  mode?: "create" | "edit";
  defaultValues?: Partial<BulkRegistrationFormValues> & { _id?: string };
  onSuccess?: () => void;
  disableEmail?: boolean;
  prefillEmail?: string | null;
  isExistingUser?: boolean;
}

export default function AddSpotRegistrationForm({
  eventId,
  mode = "create",
  defaultValues,
  onSuccess,
  disableEmail = false,
  prefillEmail,
  isExistingUser,
}: Props) {

  // API 
const {
  data: cardProfilesData,
  isLoading: cardProfilesLoading,
} = useSWR(
  `${process.env.NEXT_PUBLIC_API_URL}/api/card-profiles/active`,
  fetcher
);

  const cardProfiles = cardProfilesData?.data || [];

  const form = useForm<BulkRegistrationFormValues>({
    resolver: zodResolver(BulkRegistrationFormSchema),
    defaultValues: {
      userId: defaultValues?.userId || "",
      prefix: "Dr",
      name: "",
      gender: "",
      cardProfileId: "",
      email: prefillEmail || defaultValues?.email || "",
      mobile: "",
      affiliation: "",
      designation: "",
      department: "",
      mciRegistered: "no",
      mciNumber: "",
      mciState: "",
      address: "",
      country: "",
      state: "",
      city: "",
      pincode: "",
      ...(defaultValues || {}),
    },
  });

  const [submitting, setSubmitting] = useState(false);
  const selectedCountry = form.watch("country");

  /* ================= PREFILL ================= */

  useEffect(() => {
    if (defaultValues) {
      form.reset({
        ...defaultValues,
      });
    }
  }, [defaultValues, form]);


  useEffect(() => {
    if (prefillEmail) {
      form.setValue("email", prefillEmail);
    }
  }, [prefillEmail, form]);

  const mciRegistered = form.watch("mciRegistered");



  useEffect(() => {
    if (!cardProfiles.length) return;

    const delegateProfile = cardProfiles.find(
      (item: any) =>
        item.CardProfileName?.trim().toLowerCase() === "delegate"
    );

    if (
      delegateProfile &&
      !form.getValues("cardProfileId")
    ) {
      form.setValue(
        "cardProfileId",
        delegateProfile._id
      );

      form.trigger("cardProfileId");
    }
  }, [cardProfiles, form]);

  /* ================= SUBMIT ================= */

  const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

  const onSubmit = async (values: BulkRegistrationFormValues) => {
    if (submitting) return;
    setSubmitting(true);

    try {
      const token = localStorage.getItem("token");

      /* ================= EDIT MODE ================= */
      if (mode === "edit" && defaultValues?._id) {
        toast.loading("Updating registration...");

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/registrations/${defaultValues._id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              ...(token && { Authorization: `Bearer ${token}` }),
            },
            body: JSON.stringify(values),
          }
        );

        const data = await res.json();

        if (!res.ok || !data?.success) {
          toast.dismiss();
          toast.error(data?.message || "Update failed");
          return;
        }

        toast.dismiss();
        toast.success("Registration updated successfully");

        onSuccess?.();
        return; // ✅ stop here
      }

      /* ================= CREATE MODE ================= */

      let userId = values.userId;
      const isExistingUser = !!values.userId;

      /* -------- STEP 1: CREATE USER (only if new) -------- */
      if (!isExistingUser) {
        toast.loading("Creating user...");

        const createRes = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/create-user`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token && { Authorization: `Bearer ${token}` }),
            },
            body: JSON.stringify(values),
          }
        );

        const createData = await createRes.json();

        if (!createRes.ok || !createData?.success) {
          toast.dismiss();
          toast.error(createData?.message || "User creation failed");
          return;
        }

        userId = createData.user?.id;

        toast.dismiss();
        toast.success("User created successfully");

        await sleep(800); // smooth UX
      }

      /* -------- STEP 2: REGISTER -------- */
      toast.loading("Registering...");

      const payload = {
        userId,
        name: values.name,
        email: values.email,
        mobile: values.mobile,
        prefix: values.prefix || "Dr",
        gender: values.gender,
        cardProfileId: values.cardProfileId,
        affiliation: values.affiliation,
        designation: values.designation,
        department: values.department,
        address: values.address,
        country: values.country,
        state: values.state,
        city: values.city,
        pincode: values.pincode,
        mciRegistered: values.mciRegistered,
        mciNumber: values.mciNumber || "",
        mciState: values.mciState || "",
      };

      const registerRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/spot-register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
          body: JSON.stringify(payload),
        }
      );

      const registerData = await registerRes.json();

      if (!registerRes.ok || !registerData?.success) {
        toast.dismiss();
        toast.error(registerData?.message || "Registration failed");
        return;
      }

      toast.dismiss();
      toast.success("Registration successful");

      form.reset();
      onSuccess?.();

    } catch (err) {
      console.error(err);
      toast.dismiss();
      toast.error("Server error");
    } finally {
      setSubmitting(false);
    }
  };
  /* ================= UI ================= */

  return (
    <div className="bg-card border rounded-2xl shadow-sm p-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
            {/* Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Attendee Name (As per government ID) *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter attendee name (As per government ID)..."
                      {...field}
                    />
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
                  <FormLabel>Email *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter attendee email address"
                      type="email"
                      {...field}
                      disabled={disableEmail || mode === 'edit'}
                      className={
                        disableEmail || mode === 'edit'
                          ? 'bg-gray-100 cursor-not-allowed'
                          : ''
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="mobile"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mobile *</FormLabel>
                  <FormControl>
                    <Input
                      type="tel"
                      placeholder="Enter 10-digit mobile number"
                      value={field.value || ''}
                      onChange={(e) => {
                        // ✅ allow only digits and max 10 length
                        const value = e.target.value
                          .replace(/\D/g, '')
                          .slice(0, 10)
                        field.onChange(value)
                      }}
                      inputMode="numeric"
                      maxLength={10}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Gender */}
            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender *</FormLabel>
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
                    <Input {...field} placeholder="Enter attendee affiliation" />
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
                    <Input {...field} placeholder="Enter attendee designation" />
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
                  <FormLabel>Department *</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter attendee department" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Badge Profile */}
            <FormField
              control={form.control}
              name="cardProfileId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Badge Profile *</FormLabel>

                  <FormControl>
                    <Select
                      value={field.value || undefined}
                      onValueChange={field.onChange}
                      disabled={
                        cardProfilesLoading ||
                        !!field.value
                      }
                    >
                      <SelectTrigger className="w-full p-3">

                        {cardProfilesLoading ? (
                          <span className="text-muted-foreground animate-pulse">
                            Loading badge profiles...
                          </span>
                        ) : (
                          <SelectValue placeholder="Select Badge Profile" />
                        )}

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

            {/* MCI */}
            <FormField
              control={form.control}
              name="mciRegistered"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>MCI Registered?</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="w-full p-3">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yes">Yes</SelectItem>
                      <SelectItem value="no">No</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {mciRegistered === 'yes' && (
              <>
                <FormField
                  control={form.control}
                  name="mciNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>MCI Number</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Enter attendee MCI Number"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="mciState"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>MCI State</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Enter attendee MCI state"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </>
            )}

            {/* Address */}
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Address *</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Enter attendee full address"
                    />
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
                  <FormLabel>Pincode *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      inputMode="numeric"
                      onChange={(e) =>
                        field.onChange(e.target.value.replace(/\D/g, ''))
                      }
                      placeholder="Enter attendee pincode number"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-center pt-4">
            <Button
              type="submit"
              disabled={submitting}
              className="bg-sky-800 hover:bg-sky-900"
            >
              {submitting
                ? !isExistingUser
                  ? 'Processing...'
                  : 'Registering...'
                : mode === 'edit'
                  ? 'Update Registration'
                  : 'Confirm Registration'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}