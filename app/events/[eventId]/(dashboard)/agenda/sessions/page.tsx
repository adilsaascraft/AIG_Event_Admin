"use client";
import { SessionCard } from "@/components/session-card";
import { sessionData } from "@/data/sessionData";  // Import the session data
import { Sheet, SheetContent} from "@/components/ui/sheet";
import { useState } from "react";
import AddSessionForm from "@/components/forms/AddSessionForm";
import { OrganizerFormValues } from "@/validations/organizerSchema";
import { Button } from "@/components/ui/button";

export default function SessionPage() {
  const [sheetOpen, setSheetOpen] = useState(false);
    const [editingOrganizer, setEditingOrganizer] =
      useState<OrganizerFormValues & { _id?: string } | null>(null);

      
  function handleSave( ) {
    // For now, just close the sheet and reset editingOrganizer.
    setSheetOpen(false);
    setEditingOrganizer(null);

    // Here you would typically update your session data or make an API call.
    // Example:
    // if (entry._id) {
    //   // Update existing session
    // } else {
    //   // Add new session
    // }
  }

  function handleAdd(): void {
    setEditingOrganizer(null); // Reset any editing state
    setSheetOpen(true); // Open the sheet to add a new session
  }

  return (
       <div className="bg-background text-foreground p-4 gap-4 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Sessions</h1>
        
        <Button onClick={handleAdd} className="bg-sky-800 text-white hover:bg-sky-900">
          + Add Session 
        </Button>
        
      </div>
      <h2 className="stick">Day -1 September 26, 2026 (Friday)</h2>
      <div className="sticky top-0 z-10 bg-sky-800 text-white text-xs uppercase font-semibold tracking-wide px-4 py-2 flex gap-20">
          <span>Session Time</span>
          <span>Session Topic</span>
        </div>
      {/* Map through the sessionData to display each main title and sessions */}
      {sessionData.map((mainSession, index) => (
        <SessionCard
          key={index}  // Use index as the key for the mapped items
          mainTitle={mainSession.mainTitle}
          mainTime={mainSession.mainTime}
          sessions={mainSession.sessions}
        />
      ))}

      {/* Drawer/Sheet */}
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetContent side="right" className="w-[500px] sm:w-[600px]">
                <div className="p-4 border-b">
                <h2 className="text-xl font-semibold">
                {editingOrganizer ? "Edit Session" : "Add Session"}
                </h2>
                </div>
                <AddSessionForm defaultValues={editingOrganizer || undefined} onSave={handleSave}/>
              </SheetContent>
            </Sheet>
    </div>
  );
}
