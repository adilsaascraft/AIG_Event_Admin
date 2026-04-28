// components/draggable/FormBuilder.tsx
"use client";

import { useCallback, useMemo, useState } from "react";
import Canvas from "./Canvas";
import FieldSettings from "./FieldSettings";
import useFormStore from "@/stores/formStore";
import { Button } from "@/components/ui/button";
import useSWR from "swr";
import { fetchClient } from "@/lib/fetchClient";
import { fetcher } from "@/lib/fetcher";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog";

/**
 * Props:
 *  - eventId: string (passed from page.tsx)
 */
export default function FormBuilder({ eventId }: { eventId: string }) {
  // store hooks
  const formTitle = useFormStore((s) => s.formTitle);
  const setFormTitle = useFormStore((s) => s.setFormTitle);
  const fields = useFormStore((s) => s.fields);
  const setFields = useFormStore((s) => s.setFields);
  const loadForm = useFormStore((s) => s.loadForm);
  const resetForm = useFormStore((s) => s.resetForm);
  const setFormId = useFormStore((s) => s.setFormId);
  const selectField = useFormStore((s) => s.selectField);
  const selectedId = useFormStore((s) => s.selectedId);

  // local UI state
  const [isEditingMode, setIsEditingMode] = useState(false); // user clicked Edit to edit a saved form
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // SWR: GET saved form for eventId
  const shouldFetch = Boolean(eventId);
  const { data, error, isValidating, mutate } = useSWR(
    shouldFetch ? `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/dynamic-form` : null,
    fetcher
  );

  // interpret backend response shape: sample: { success, message, data: { _id, title, fields } }
  const savedForm = useMemo(() => {
    if (!data) return null;
    if (data.data && typeof data.data === "object") return data.data;
    if (data.title || data.fields) return data;
    return null;
  }, [data]);

  const inViewMode = Boolean(savedForm) && !isEditingMode;
  const isLoading = isValidating && !savedForm && !error;

  // helper: POST create form
  const handleSave = useCallback(async () => {
    if (!eventId) {
      toast.error("Missing event id");
      return;
    }

    setIsSaving(true);
    const loadingId = toast.loading("Saving form...");
    try {
      const payload = { title: formTitle, fields };
      const res = await fetchClient(`${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/dynamic-form`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = json?.message || "Failed to save";
        throw new Error(msg);
      }

      // backend sample returns json.data with created form
      const returned = json?.data || json;
      const id = returned?._id || returned?.id || null;
      if (id) setFormId(id);

      // revalidate and switch to view mode (we'll show preview)
      await mutate();
      setIsEditingMode(false);
      toast.dismiss(loadingId);
      toast.success("Form saved successfully");
    } catch (err: any) {
      console.error("Save error", err);
      toast.dismiss();
      toast.error("Error saving form: " + (err?.message || "Unknown error"));
    } finally {
      setIsSaving(false);
    }
  }, [eventId, formTitle, fields, mutate, setFormId]);

  // helper: PUT update
  const handleUpdate = useCallback(
    async (formId?: string) => {
      const id = formId || (savedForm && (savedForm._id || savedForm.id));
      if (!id) {
        toast.error("Missing form id to update");
        return;
      }

      setIsUpdating(true);
      const loadingId = toast.loading("Updating form...");
      try {
        const payload = { title: formTitle, fields };
        const res = await fetchClient(`${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/dynamic-form/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const json = await res.json().catch(() => null);
        if (!res.ok) {
          const msg = json?.message || "Failed to update";
          throw new Error(msg);
        }

        await mutate();
        setIsEditingMode(false);
        toast.dismiss(loadingId);
        toast.success("Form updated successfully");
      } catch (err: any) {
        console.error("Update error", err);
        toast.dismiss();
        toast.error("Error updating form: " + (err?.message || "Unknown error"));
      } finally {
        setIsUpdating(false);
      }
    },
    [fields, formTitle, savedForm, mutate]
  );

  // state for dialog
const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

// open dialog
const openDeleteDialog = () => setDeleteDialogOpen(true);

// CONFIRMED DELETE
const confirmDelete = useCallback(async () => {
  const id = savedForm && (savedForm._id || savedForm.id);
  if (!id) {
    toast.error("No form created yet. Create a form first.");
    return;
  }

  setIsDeleting(true);
  const loadingId = toast.loading("Deleting form...");
  try {
    const res = await fetchClient(
      `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/dynamic-form/${id}`,
      { method: "DELETE", headers: { "Content-Type": "application/json" } }
    );

    const json = await res.json().catch(() => null);
    if (!res.ok) throw new Error(json?.message || "Failed to delete");

    resetForm();
    await mutate();

    toast.dismiss(loadingId);
    toast.warning("Form deleted permanently");
  } catch (err: any) {
    toast.dismiss();
    toast.error("Error deleting form: " + (err?.message || "Unknown error"));
  } finally {
    setIsDeleting(false);
    setDeleteDialogOpen(false); // close dialog
  }
}, [savedForm, mutate, resetForm]);


  // When user clicks "Edit Form" in view mode: load into store and switch to edit mode
  const handleEditMode = useCallback(() => {
    if (!savedForm) return;
    // load saved values into store
    loadForm(savedForm.title || "Untitled Form", savedForm.fields || [], savedForm._id || savedForm.id || null);
    // select first field so field settings populate
    if (Array.isArray(savedForm.fields) && savedForm.fields.length > 0) {
      selectField(savedForm.fields[0].id || savedForm.fields[0]._id || null);
    }
    setIsEditingMode(true);
  }, [savedForm, loadForm, selectField]);

  // Small preview renderer (view mode)
  function FormPreview({ fields }: { fields: any[] }) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold text-center">{savedForm?.title || "Dynamic Form"}</h1>

        <div className="bg-white rounded-lg shadow p-4 space-y-3">
          {fields.map((f: any) => (
            <div key={f.id || f._id || Math.random()} className="border rounded p-3">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium">{f.label}</div>
                <div className="text-xs text-slate-500">{f.type}</div>
              </div>
              {f.description && <div className="text-xs text-slate-400 mt-1">{f.description}</div>}

              <div className="mt-2">
                {f.type === "select" && <div className="text-sm">{(f.options || []).join(", ")}</div>}
                {f.type === "radio" && (
                  <div className="flex gap-3">
                    {(f.options || []).map((opt: string, i: number) => (
                      <label key={i} className="text-sm">
                        <input type="radio" name={f.id} disabled className="mr-1" />
                        {opt}
                      </label>
                    ))}
                  </div>
                )}
                {f.type === "checkbox" && (
                  <div className="flex gap-3 flex-wrap">
                    {(f.options || []).map((opt: string, i: number) => (
                      <label key={i} className="text-sm inline-flex items-center gap-2">
                        <input type="checkbox" disabled />
                        {opt}
                      </label>
                    ))}
                  </div>
                )}
                {(f.type === "input" || f.type === "textarea") && (
                  <div className="text-sm text-slate-600">{f.placeholder || f.defaultValue || "—"}</div>
                )}
                {f.type === "file" && <div className="text-sm text-slate-600">File upload (max {f.maxFileSize || "—"} MB)</div>}
                {f.type === "date" && <div className="text-sm text-slate-600">{f.defaultValue || "—"}</div>}
              </div>
            </div>
          ))}

          {/* Actions row for preview (desktop): Edit + Delete */}
          <div className="flex justify-center gap-3 pt-3">
  <Button
    onClick={handleEditMode}
    className="bg-sky-800 hover:bg-sky-900"
  >
    Edit Form
  </Button>

  {/* DELETE WITH SHADCN DIALOG */}
  <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
    <AlertDialogTrigger asChild>
      <Button
        variant="destructive"
        onClick={openDeleteDialog}
        disabled={isDeleting}
        className="bg-red-600 hover:bg-red-700"
      >
        {isDeleting ? "Deleting..." : "Delete Form"}
      </Button>
    </AlertDialogTrigger>

    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Delete this form?</AlertDialogTitle>
        <AlertDialogDescription>
          This action cannot be undone.
        </AlertDialogDescription>
      </AlertDialogHeader>

      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction
          className="bg-red-600 hover:bg-red-700 text-white"
          onClick={confirmDelete}
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</div>

        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-12 gap-4">
      {/* Title and page heading: show only in Create/Edit (not in readonly view) */}
      <div className="col-span-12">
        {/* Show heading + title editor only when creating new form OR when editing */}
        {(!savedForm || isEditingMode) && (
          <div className="flex items-center justify-between mb-4">

            {/* show small note on desktop when creating new form */}
            <div className="hidden md:flex items-center gap-3">
              {!savedForm && <div className="text-sm text-slate-500">Create new form for this event</div>}
            </div>
          </div>
        )}

        {/* When in view mode, we show nothing here because preview (below) will show title & actions */}
      </div>

      {/* Left: Canvas or Preview */}
      <main className="col-span-12 md:col-span-9 space-y-4">
        {/* loading skeleton */}
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-6 w-1/3 bg-slate-200 rounded animate-pulse" />
            <div className="space-y-2">
              <div className="h-24 bg-white rounded shadow p-4 animate-pulse" />
              <div className="h-24 bg-white rounded shadow p-4 animate-pulse" />
              <div className="h-24 bg-white rounded shadow p-4 animate-pulse" />
            </div>
          </div>
        ) : inViewMode && savedForm ? (
          // VIEW mode: show preview (with title and single actions row)
          <FormPreview fields={savedForm.fields || []} />
        ) : (
          // CREATE / EDIT mode: show canvas and mobile settings below
          <>
            <Canvas />

            {/* mobile: FieldSettings below canvas */}
            <div className="md:hidden mt-4">
              <FieldSettings />
            </div>

            {/* Save / Update / Delete button row (for edit mode show Update + Delete side-by-side) */}
            <div className="flex justify-center mt-4 gap-3">
              {!savedForm || isEditingMode ? (
                <>
                  {savedForm && (savedForm._id || savedForm.id) ? (
                    <>
                      <Button
                        className="bg-sky-800 hover:bg-sky-900 text-white"
                        onClick={() => handleUpdate(savedForm._id || savedForm.id)}
                        disabled={isUpdating}
                      >
                        {isUpdating ? "Updating..." : "Update Form"}
                      </Button>
                    </>
                  ) : (
                    <Button
                      className="bg-sky-800 hover:bg-sky-900 text-white"
                      onClick={handleSave}
                      disabled={isSaving}
                    >
                      {isSaving ? "Saving..." : "Save Form"}
                    </Button>
                  )}
                </>
              ) : null}
            </div>
          </>
        )}
      </main>

      {/* Right: FieldSettings (desktop) */}
      <aside className="hidden md:block col-span-3 space-y-4">
        {/* show field settings only in create/edit */}
        {(!inViewMode || isEditingMode) && <FieldSettings />}
        {/* remove duplicate action blocks from here */}
      </aside>
    </div>
  );
}
