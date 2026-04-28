"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { Plus, X } from "lucide-react";

// =======================
// ✅ ZOD SCHEMA
// =======================

const TravelSettingsSchema = z.object({
  enabled: z.boolean(),
  approvalRequired: z.boolean(),
  defaultStatus: z.string(),

  travelTypes: z.array(z.string()).min(1, "At least one type required"),

  statuses: z.array(
    z.object({
      name: z.string(),
      color: z.string(),
    })
  ),

  notifications: z.object({
    email: z.boolean(),
    sms: z.boolean(),
  }),
});

type TravelSettingsValues = z.infer<typeof TravelSettingsSchema>;

// =======================
// ✅ MAIN COMPONENT
// =======================

export default function TravelSettingsPage() {
  const { eventId } = useParams();

  const [loading, setLoading] = useState(false);
  const [newType, setNewType] = useState("");
  const [newStatus, setNewStatus] = useState("");

  const form = useForm<TravelSettingsValues>({
    resolver: zodResolver(TravelSettingsSchema),
    defaultValues: {
      enabled: true,
      approvalRequired: true,
      defaultStatus: "Pending",
      travelTypes: ["Flight", "Train"],
      statuses: [
        { name: "Pending", color: "yellow" },
        { name: "Confirmed", color: "green" },
        { name: "Cancelled", color: "red" },
      ],
      notifications: {
        email: true,
        sms: false,
      },
    },
  });

  // =======================
  // ✅ FETCH SETTINGS
  // =======================
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch(
          `/api/events/${eventId}/travel-settings`
        );
        if (!res.ok) return;

        const data = await res.json();
        form.reset(data);
      } catch (err) {
        console.error(err);
      }
    };

    if (eventId) fetchSettings();
  }, [eventId, form]);

  // =======================
  // ✅ SUBMIT
  // =======================
  const onSubmit = async (values: TravelSettingsValues) => {
    setLoading(true);
    try {
      await fetch(`/api/events/${eventId}/travel-settings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      alert("Settings saved successfully");
    } catch (err) {
      console.error(err);
      alert("Error saving settings");
    } finally {
      setLoading(false);
    }
  };

  // =======================
  // ✅ HELPERS
  // =======================

  const addTravelType = () => {
    if (!newType.trim()) return;
    form.setValue("travelTypes", [
      ...form.getValues("travelTypes"),
      newType,
    ]);
    setNewType("");
  };

  const removeTravelType = (type: string) => {
    form.setValue(
      "travelTypes",
      form.getValues("travelTypes").filter((t) => t !== type)
    );
  };

  const addStatus = () => {
    if (!newStatus.trim()) return;
    form.setValue("statuses", [
      ...form.getValues("statuses"),
      { name: newStatus, color: "gray" },
    ]);
    setNewStatus("");
  };

  const removeStatus = (name: string) => {
    form.setValue(
      "statuses",
      form.getValues("statuses").filter((s) => s.name !== name)
    );
  };

  // =======================
  // ✅ UI
  // =======================

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-4">

      <Tabs defaultValue="general">

        <TabsList className="flex flex-wrap">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="types">Travel Types</TabsTrigger>
          <TabsTrigger value="status">Status</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        {/* ================= GENERAL ================= */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">

              <div className="flex items-center justify-between">
                <span>Enable Travel Module</span>
                <Switch
                  checked={form.watch("enabled")}
                  onCheckedChange={(val) =>
                    form.setValue("enabled", val)
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <span>Require Approval</span>
                <Switch
                  checked={form.watch("approvalRequired")}
                  onCheckedChange={(val) =>
                    form.setValue("approvalRequired", val)
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium">
                  Default Status
                </label>
                <Input {...form.register("defaultStatus")} />
              </div>

            </CardContent>
          </Card>
        </TabsContent>

        {/* ================= TYPES ================= */}
        <TabsContent value="types">
          <Card>
            <CardHeader>
              <CardTitle>Travel Types</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">

              <div className="flex gap-2">
                <Input
                  placeholder="Add type"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                />
                <Button type="button" onClick={addTravelType}>
                  <Plus size={16} />
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                {form.watch("travelTypes").map((type) => (
                  <Badge key={type} className="flex gap-2">
                    {type}
                    <X
                      size={14}
                      className="cursor-pointer"
                      onClick={() => removeTravelType(type)}
                    />
                  </Badge>
                ))}
              </div>

            </CardContent>
          </Card>
        </TabsContent>

        {/* ================= STATUS ================= */}
        <TabsContent value="status">
          <Card>
            <CardHeader>
              <CardTitle>Status Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">

              <div className="flex gap-2">
                <Input
                  placeholder="Add status"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                />
                <Button type="button" onClick={addStatus}>
                  <Plus size={16} />
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                {form.watch("statuses").map((s) => (
                  <Badge key={s.name} variant="outline" className="flex gap-2">
                    {s.name}
                    <X
                      size={14}
                      className="cursor-pointer"
                      onClick={() => removeStatus(s.name)}
                    />
                  </Badge>
                ))}
              </div>

            </CardContent>
          </Card>
        </TabsContent>

        {/* ================= NOTIFICATIONS ================= */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">

              <div className="flex items-center justify-between">
                <span>Email Notifications</span>
                <Switch
                  checked={form.watch("notifications.email")}
                  onCheckedChange={(val) =>
                    form.setValue("notifications.email", val)
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <span>SMS Notifications</span>
                <Switch
                  checked={form.watch("notifications.sms")}
                  onCheckedChange={(val) =>
                    form.setValue("notifications.sms", val)
                  }
                />
              </div>

            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>

      {/* ================= SAVE BUTTON ================= */}
      <div className="flex justify-end">
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save Settings"}
        </Button>
      </div>

    </form>
  );
}