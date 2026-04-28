// app/events/[eventId]/(dashboard)/registration/registration-form/page.tsx
import FormBuilder from "@/components/draggable/FormBuilder";

export default async function Page({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params; // <-- FIX: unwrap Promise

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <FormBuilder eventId={eventId} />
    </div>
  );
}
