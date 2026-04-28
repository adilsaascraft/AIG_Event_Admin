"use client";

import { useEffect, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AbstractSettingSchema,
  AbstractSettingValues,
} from "@/validations/abstractSchema";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import { abstractSettings, Input } from "@/lib/imports";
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
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";


interface AbstractSettingClientProps {
  eventId: string;
}

export default function AbstractSettingClient({
  eventId,
}: AbstractSettingClientProps) {
  const [settingId, setSettingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const form = useForm<AbstractSettingValues>({
    resolver: zodResolver(
      AbstractSettingSchema
    ) as unknown as Resolver<AbstractSettingValues>,
    defaultValues: {
      regRequiredForAbstractSubmission: false,
      uploadFileRequired: false,
      uploadVideoUrlRequired: false,
      abstractSubmissionStartDate: undefined,
      abstractSubmissionEndDate: undefined,
      numberOfAbstractSubmission: undefined,
      abstractWordCount: undefined,
      reviewingType: "ACCEPT_REJECT",
      minimumScore: undefined,
      maximumScore: undefined,
      abstractGuideline: '',
    },
  });

  const startDate = form.watch("abstractSubmissionStartDate");
  const reviewingType = form.watch("reviewingType");


  // Auto-clear end date if start date > end date
  useEffect(() => {
    const endDate = form.getValues("abstractSubmissionEndDate");
    if (startDate && endDate && endDate < startDate) {
      form.setValue("abstractSubmissionEndDate", undefined);
    }
  }, [startDate, form]);

  // 🧩 Fetch settings (GET)
  const fetchSettings = async () => {
    try {
      setInitialLoading(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized! Token not found.");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/abstract-settings`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      console.log(data)

      if (data?.success && data.data) {
        const s = data.data;

        setSettingId(s._id);

        form.reset({
          regRequiredForAbstractSubmission:
            s.regRequiredForAbstractSubmission ?? false,

          uploadFileRequired: s.uploadFileRequired ?? false,
          uploadVideoUrlRequired: s.uploadVideoUrlRequired ?? false,

          abstractSubmissionStartDate: s.abstractSubmissionStartDate
            ? new Date(s.abstractSubmissionStartDate)
            : undefined,

          abstractSubmissionEndDate: s.abstractSubmissionEndDate
            ? new Date(s.abstractSubmissionEndDate)
            : undefined,

          numberOfAbstractSubmission: s.numberOfAbstractSubmission ?? undefined,
          abstractWordCount: s.abstractWordCount ?? undefined,

          // ✅ ADD THESE (YOU MISSED THEM)
          reviewingType: s.reviewingType ?? "ACCEPT_REJECT",
          minimumScore: s.minimumScore ?? undefined,
          maximumScore: s.maximumScore ?? undefined,

          message: s.message ?? "",
          abstractGuideline: s.abstractGuideline ?? "",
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
  const onSubmit = async (data: AbstractSettingValues) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized! Token not found.");

      let url = "";
      let method = "";

      const body = JSON.stringify({
        ...data,
        abstractSubmissionStartDate: data.abstractSubmissionStartDate
          ? data.abstractSubmissionStartDate.toISOString()
          : null,
        abstractSubmissionEndDate: data.abstractSubmissionEndDate
          ? data.abstractSubmissionEndDate.toISOString()
          : null,
      });

      if (!settingId) {
        // POST API
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/abstract-settings`;
        method = "POST";
      } else {
        // PUT API
        url = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/abstract-settings/${settingId}`;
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
      if (!res.ok)
        throw new Error(result.message || "Failed to save abstract settings");

      toast.success(
        !settingId
          ? "Abstract setting saved successfully!"
          : "Abstract setting updated successfully!",
        { description: getIndianFormattedDate() }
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
      <h2 className="text-2xl font-semibold tracking-tight">
        Abstract Settings
      </h2>

      <Form {...form}>
        <form className="space-y-8">
          {/* --- Toggle Section --- */}
          <div>
            <div className="space-y-4">
              {abstractSettings.map(({ key, title, desc }) => (
                <FormField
                  key={key}
                  control={form.control}
                  name={key}
                  render={({ field }) => (
                    <Card
                      className={`border rounded-xl shadow-sm transition-colors duration-200 ${isEditing
                        ? "border-sky-500/60 bg-sky-50"
                        : "border-gray-200"
                        }`}
                    >
                      <CardContent className="flex items-center justify-between p-4">
                        <div>
                          <h4 className="font-semibold">{title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {desc}
                          </p>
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
                            className={`font-medium ${field.value
                              ? "text-green-600"
                              : "text-muted-foreground"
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

          {/* --- Dates Section --- */}
          <div
            className={`rounded-xl p-4 transition-colors duration-200 ${isEditing ? "border border-sky-500/60 bg-sky-50" : ""
              }`}
          >
            <h3 className="font-medium text-lg mb-4">
              Abstract Submission Dates (2)
            </h3>

            <FormField
              control={form.control}
              name="abstractSubmissionStartDate"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel>Abstract Submission Start Date</FormLabel>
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
              name="abstractSubmissionEndDate"
              render={({ field }) => (
                <FormItem className="space-y-2 mt-6">
                  <FormLabel>Abstract Submission End Date</FormLabel>
                  <FormControl>
                    <DatePicker
                      date={field.value}
                      onChange={field.onChange}
                      disablePast
                      minDate={form.getValues("abstractSubmissionStartDate")}
                      disabled={!isEditing && !!settingId}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* --- Number Fields Section --- */}
          <div
            className={`rounded-xl p-4 mt-6 transition-colors duration-200 ${isEditing ? "border border-sky-500/60 bg-sky-50" : ""
              }`}
          >
            <h3 className="font-medium text-lg mb-4">Abstract Rules (2)</h3>

            {/* Number of reviewers per category */}
            <FormField
              control={form.control}
              name="numberOfAbstractSubmission"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel>Number of abstract allowed to submit</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="e.g. 1, 2, 3"
                      disabled={!isEditing && !!settingId}
                      value={field.value ?? ""}
                      onChange={(e) => {
                        let val = e.target.value.replace(/\D/g, ""); // keep only digits
                        if (val.length > 3) val = val.slice(0, 3); // max 3 digits
                        field.onChange(val === "" ? undefined : Number(val));
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Word count allowed */}
            <FormField
              control={form.control}
              name="abstractWordCount"
              render={({ field }) => (
                <FormItem className="space-y-2 mt-6">
                  <FormLabel>Number of words allowed per abstract submission</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="e.g. 300, 500, 1000"
                      disabled={!isEditing && !!settingId}
                      value={field.value ?? ""}
                      onChange={(e) => {
                        let val = e.target.value.replace(/\D/g, ""); // only digits
                        if (val.length > 10) val = val.slice(0, 10); // max 10 digits
                        field.onChange(val === "" ? undefined : Number(val));
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* --- Reviewing Rule Section --- */}
          <div
            className={`rounded-xl p-4 mt-6 transition-colors duration-200 ${isEditing ? "border border-sky-500/60 bg-sky-50" : ""
              }`}
          >
            <h3 className="font-medium text-lg mb-4">Reviewing Rule (1)</h3>

            {/* Reviewing Type Dropdown */}
            <FormField
              control={form.control}
              name="reviewingType"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel>Reviewing Type</FormLabel>
                  <FormControl>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={!isEditing && !!settingId}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select reviewing type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACCEPT_REJECT">
                          Accept / Reject
                        </SelectItem>
                        <SelectItem value="SCORE_BASED">
                          Score Based
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />


            {/* Conditional Score Fields */}
            {reviewingType === "SCORE_BASED" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                {/* Minimum Score */}
                <FormField
                  control={form.control}
                  name="minimumScore"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel>Minimum Score</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          placeholder="e.g. 1"
                          disabled={!isEditing && !!settingId}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value === ""
                                ? undefined
                                : Number(e.target.value)
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Maximum Score */}
                <FormField
                  control={form.control}
                  name="maximumScore"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel>Maximum Score</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          placeholder="e.g. 10"
                          disabled={!isEditing && !!settingId}
                          value={field.value ?? ""}
                          onChange={(e) =>
                            field.onChange(
                              e.target.value === ""
                                ? undefined
                                : Number(e.target.value)
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>



          {/* --- Description Fields Section --- */}
          <div
            className={`rounded-xl p-4 mt-6 transition-colors duration-200 ${isEditing ? "border border-sky-500/60 bg-sky-50" : ""
              }`}
          >
            <h3 className="font-medium text-lg mb-4">Messages (2)</h3>

            {/* Message textarea */}
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem className="space-y-2 mt-6">
                  <FormLabel>Abstract Close Message</FormLabel>
                  <FormControl>
                    <Textarea
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="Enter abstract submission close message"
                      rows={4}
                      disabled={!isEditing && !!settingId}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Description (Textarea) */}
            <FormField
              control={form.control}
              name="abstractGuideline"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="pt-4">Abstract Guideline (if any)</FormLabel>
                  <FormControl>
                    <Textarea
                      className="w-full rounded-md border px-3 py-2"
                      placeholder="Write something..."
                      rows={6}
                      disabled={!isEditing && !!settingId}
                      value={field.value ?? ""}
                      onChange={field.onChange}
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
                {loading && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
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
          {date ? format(date, "MM/dd/yyyy") : (
            <span>Pick a date</span>
          )}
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
