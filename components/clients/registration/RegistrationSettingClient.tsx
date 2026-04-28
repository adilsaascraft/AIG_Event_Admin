"use client";

import { useEffect, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RegistrationSettingSchema, RegistrationSettingValues } from "@/validations/registrationSchema";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { settingsList } from "@/lib/imports";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

interface RegistrationSettingClientProps {
  eventId: string;
}

export default function RegistrationSettingClient({ eventId }: RegistrationSettingClientProps) {
  const [settingId, setSettingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const form = useForm<RegistrationSettingValues>({
    resolver: zodResolver(RegistrationSettingSchema) as unknown as Resolver<RegistrationSettingValues>,
    defaultValues: {
      attendeeRegistration: false,
      accompanyRegistration: false,
      workshopRegistration: false,
      banquetRegistration: false,
      eventRegistrationStartDate: undefined,
      eventRegistrationEndDate: undefined,
      regClosedMessage:""
    },
  });

  const startDate = form.watch("eventRegistrationStartDate");

  // Auto-clear end date if start date > end date
  useEffect(() => {
    const endDate = form.getValues("eventRegistrationEndDate");
    if (startDate && endDate && endDate < startDate) {
      form.setValue("eventRegistrationEndDate", undefined);
    }
  }, [startDate, form]);

  // 🧩 Fetch settings (GET)
  const fetchSettings = async () => {
    try {
      setInitialLoading(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized! Token not found.");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/registration-settings`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (data?.success && data.data.length > 0) {
        const s = data.data[0];
        setSettingId(s._id);
        form.reset({
          regClosedMessage:s.regClosedMessage,
          attendeeRegistration: s.attendeeRegistration,
          accompanyRegistration: s.accompanyRegistration,
          workshopRegistration: s.workshopRegistration,
          banquetRegistration: s.banquetRegistration,
          eventRegistrationStartDate: s.eventRegistrationStartDate
            ? new Date(s.eventRegistrationStartDate)
            : undefined,
          eventRegistrationEndDate: s.eventRegistrationEndDate
            ? new Date(s.eventRegistrationEndDate)
            : undefined,
        });
      }
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setInitialLoading(false);
      setIsEditing(false);
    }
  };

  useEffect(() => {
    if (eventId) fetchSettings();
  }, [eventId]);

  // Submit handler (POST or PUT)
  const onSubmit = async (data: RegistrationSettingValues) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized! Token not found.");

      let url = "";
      let method = "";

      const body = JSON.stringify({
        ...data,
        eventRegistrationStartDate: data.eventRegistrationStartDate
          ? data.eventRegistrationStartDate.toISOString()
          : null,
        eventRegistrationEndDate: data.eventRegistrationEndDate
          ? data.eventRegistrationEndDate.toISOString()
          : null,
      });

      if (!settingId) {
        // POST API - first save
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/registration-settings`;
        method = "POST";
      } else {
        // PUT API - update
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/registration-settings/${settingId}`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body,
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Failed to save registration settings");

      toast.success(
        !settingId
          ? "Registration setting saved successfully!"
          : "Registration setting updated successfully!",
        {
          description: getIndianFormattedDate(),
        }
      );

      if (!settingId && result?.data?._id) {
        setSettingId(result.data._id);
      }

      await fetchSettings(); // Refresh
      setIsEditing(false);
    } catch (err: any) {
      toast.error(err.message || "Something went wrong ❌");
    } finally {
      setLoading(false);
    }
  };

  // Skeleton loader
  if (initialLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-1/3" />
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-lg" />
          ))}
        </div>
        <Separator />
        <div className="space-y-4">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-10 w-60" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-10 w-60" />
        </div>
      </div>
    );
  }

  // 🧩 Button label logic
  let buttonLabel = "Save Setting";
  if (settingId && !isEditing) buttonLabel = "Edit Setting";
  if (isEditing && settingId) buttonLabel = "Update Setting";

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold tracking-tight">Registration Settings</h2>

      <Form {...form}>
        <form className="space-y-8">
          {/* --- Toggle Section --- */}
          <div>
            <h3 className="font-medium text-lg mb-3">Go Live (4)</h3>
            <div className="space-y-4">
              {settingsList.map(({ key, title, desc }) => (
                <FormField
                  key={key}
                  control={form.control}
                  name={key}
                  render={({ field }) => (
                    <Card
                      className={`border rounded-xl shadow-sm transition-colors duration-200 ${
                        isEditing ? "border-sky-500/60 bg-sky-50" : "border-gray-200"
                      }`}
                    >
                      <CardContent className="flex items-center justify-between p-4">
                        <div>
                          <h4 className="font-semibold">{title}</h4>
                          <p className="text-sm text-muted-foreground">{desc}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              disabled={!isEditing && !!settingId}
                            />
                          </FormControl>
                          <span
                            className={`font-medium ${
                              field.value ? "text-green-600" : "text-muted-foreground"
                            }`}
                          >
                            {field.value ? "Yes" : "No"}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                />
              ))}
            </div>
          </div>

          <Separator />

          {/* --- Dates Section --- */}
          <div
            className={`rounded-xl p-4 transition-colors duration-200 ${
              isEditing ? "border border-sky-500/60 bg-sky-50" : ""
            }`}
          >
            <h3 className="font-medium text-lg mb-4">Registration Dates (2)</h3>

            <FormField
              control={form.control}
              name="eventRegistrationStartDate"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel>Event Registration Start Date</FormLabel>
                  <FormControl>
                    <DatePicker
                      date={field.value}
                      onChange={field.onChange}
                      disablePast
                      disabled={!isEditing && !!settingId}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="eventRegistrationEndDate"
              render={({ field }) => (
                <FormItem className="space-y-2 mt-6">
                  <FormLabel>Event Registration End Date</FormLabel>
                  <FormControl>
                    <DatePicker
                      date={field.value}
                      onChange={field.onChange}
                      disablePast
                      minDate={form.getValues("eventRegistrationStartDate")}
                      disabled={!isEditing && !!settingId}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

             <FormField
              control={form.control}
              name="regClosedMessage"
              render={({ field }) => (
                <FormItem className="space-y-2 mt-6">
                  <FormLabel>Registration Closed Message</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Type Registration Closed Message"
                      className="min-h-[100px]"
                      disabled={!isEditing && !!settingId}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* --- Button Section --- */}
          <div className="flex justify-center">
            {settingId && !isEditing ? (
              <Button
                type="button"
                onClick={() => setIsEditing(true)}
                className="bg-sky-800 hover:bg-sky-900 text-white px-6"
              >
                Edit Setting
              </Button>
            ) : (
              <Button
                type="button"
                disabled={loading}
                onClick={form.handleSubmit(onSubmit)}
                className="bg-sky-800 hover:bg-sky-900 text-white px-6"
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {buttonLabel}
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}

/* -------------------- DatePicker -------------------- */
function DatePicker({
  date,
  onChange,
  disablePast,
  minDate,
  disabled,
}: {
  date?: Date;
  onChange: (date?: Date) => void;
  disablePast?: boolean;
  minDate?: Date;
  disabled?: boolean;
}) {
  const today = new Date(new Date().setHours(0, 0, 0, 0));
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-start text-left font-normal"
          disabled={disabled}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? format(date, "MM/dd/yyyy") : <span>Pick a date</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0">
        <Calendar
          mode="single"
          selected={date}
          onSelect={onChange}
          disabled={(d) => {
            if (disablePast && d < today) return true;
            if (minDate && d < minDate) return true;
            return false;
          }}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}
