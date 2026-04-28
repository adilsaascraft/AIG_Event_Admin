"use client";

import { useEffect, useState } from "react";
import useSWR, { mutate } from "swr";
import { useParams } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import RichTextEditor from "@/components/RichTextEditor";

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch terms and conditions");
  const data = await res.json();
  return data.data;
};

export default function CancellationPolicyPage() {
  const { eventId } = useParams();
  const [policy, setPolicy] = useState("");
  const [termId, setTermId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const {
    data: termsData,
    error,
    isLoading,
  } = useSWR(
    eventId
      ? `https://aig-hospital-event.onrender.com/api/events/${eventId}/terms-and-conditions`
      : null,
    fetcher
  );

  // ✅ Load from backend
  useEffect(() => {
    if (termsData && termsData.length > 0) {
      const latest = termsData[0];
      setPolicy(latest.description || "");
      setTermId(latest._id);
    } else {
      setPolicy("");
      setTermId(null);
    }
  }, [termsData]);

  const handleSave = async () => {
  if (!eventId) {
    toast.error("Missing event ID ❌");
    return;
  }

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  if (!token) {
    toast.error("No token found. Please login again.");
    return;
  }

  try {
    const method = termId ? "PUT" : "POST";
    const url = termId
      ? `https://aig-hospital-event.onrender.com/api/event-admin/terms-and-conditions/${termId}`
      : `https://aig-hospital-event.onrender.com/api/event-admin/events/${eventId}/terms-and-conditions`;

    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ description: policy }),
    });

    const result = await res.json();

    if (!res.ok || !result.success) {
      throw new Error(result.message || "Failed to save policy");
    }

    toast.success(termId ? "Policy updated ✅" : "Policy saved successfully ✅");
    setIsEditing(false);
    mutate(
      `https://aig-hospital-event.onrender.com/api/events/${eventId}/terms-and-conditions`
    );
  } catch (err: any) {
    toast.error(err.message || "Error saving policy ❌");
  }
};


  if (error)
    return <p className="text-center text-red-500 mt-8">Error loading policy ❌</p>;

  if (isLoading)
    return <p className="text-center text-gray-500 mt-8">Loading policy...</p>;

  return (
    <div className="flex flex-col min-h-screen bg-muted/30 p-4">
      <Card className="w-full shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl font-bold">
            Registration Terms & Conditions
          </CardTitle>
        </CardHeader>

        <CardContent>
          {isEditing ? (
            <RichTextEditor value={policy} onChange={setPolicy} />
          ) : (
            <div
              className="prose max-w-none min-h-[300px] bg-white p-4 rounded border text-sm"
              dangerouslySetInnerHTML={{
                __html: policy || "<p>No policy added yet.</p>",
              }}
            />
          )}
        </CardContent>

        <CardFooter className="flex justify-center items-center gap-4">
          {isEditing ? (
            <Button
              onClick={handleSave}
              className="bg-sky-800 hover:bg-sky-900 text-white"
            >
              Save
            </Button>
          ) : (
            <Button onClick={() => setIsEditing(true)} variant="outline" className="bg-sky-800 hover:bg-sky-900 text-white">
              {policy ? "Edit T&C" : "Add T&C"}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
