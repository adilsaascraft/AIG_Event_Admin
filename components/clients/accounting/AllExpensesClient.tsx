"use client";

import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import {
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { fetcher } from "@/lib/fetcher";
import { toast } from "sonner";
import AllExpensesForm from "@/components/forms/accounting/AllExpensesForm";
import AllExpensesPDF from "@/components/AllExpensesPDF";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import AmountInWords from "@/components/AmountInWords";
import { formatShortDate } from "@/lib/formatIndianDate";
import { CATEGORY_COLORS } from "@/utils/categoryColors";
import { pdf } from "@react-pdf/renderer";
export default function AllExpensesClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<any>({});
  const [token, setToken] = useState<string | null>(null);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  const { data, mutate } = useSWR(
    token
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/all-expenses`
      : null,
    fetcher
  );

  // NOTE API
  const { data: noteData } = useSWR(
    token ? `${process.env.NEXT_PUBLIC_API_URL}/api/note` : null,
    fetcher
  );

  const note = noteData?.data;

  const categories = data?.categories || [];
  const event = data?.event;
  const totals = data?.totals;



  const startEdit = (exp: any) => {
    setEditingRow(exp._id);

    setEditValues({
      [exp._id]: {
        baseAmount: exp.baseAmount,
        unit: exp.unit,
        gstTax: exp.gstTax,
      },
    });

    // ✅ move setTimeout OUTSIDE
    setTimeout(() => {
      rowRefs.current[exp._id]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 100);
  };

  const handleChange = (id: string, key: string, value: number) => {
    setEditValues((p: any) => ({
      ...p,
      [id]: { ...p[id], [key]: value },
    }));
  };

  const handleSave = async (exp: any) => {
    try {
      setSaving(true);

      const payload = {
        baseAmount: editValues[exp._id]?.baseAmount ?? exp.baseAmount,
        unit: editValues[exp._id]?.unit ?? exp.unit,
        gstTax: editValues[exp._id]?.gstTax ?? exp.gstTax,
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/all-expenses/${exp._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) throw new Error("Update failed");

      toast.success("Expense updated successfully !");
      setEditingRow(null);
      mutate();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/all-expenses/${deleteId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) throw new Error();

      toast.warning("Expense deleted successfully !");
      setDeleteId(null);
      mutate();
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  if (!data) return null;





  const handleDownloadPDF = async () => {
    try {
      setDownloading(true);

      // 🔥 Fetch fresh data
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/all-expenses`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const freshData = await res.json();

      // 🔥 Fetch latest note also
      const noteRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/note`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const freshNote = await noteRes.json();

      // 🔥 Generate PDF
      const blob = await pdf(
        <AllExpensesPDF
          data={{
            ...freshData,
            note: freshNote.data,
          }}
        />
      ).toBlob();

      // 🔥 Dynamic filename
      const fileName = `${freshData?.event?.eventName || "AIG_Event"
        }_expenses.pdf`;

      // 🔥 Download
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.click();

      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      toast.error("Failed to download PDF");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div>

      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">All Expenses</h1>

        <Button
          onClick={() => setSheetOpen(true)}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Expense
        </Button>
      </div>

      {/* SHEET */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">Add All Expenses</h2>
          </div>
          <AllExpensesForm
            onSave={() => {
              setSheetOpen(false);
              mutate();
            }}
          />
        </SheetContent>
      </Sheet>

      {/* REPORT */}
      <div className="bg-white p-6 border rounded-lg w-full relative">

        <div className="grid grid-cols-3 items-start mb-6">

          {/* LEFT */}
          <div className="flex items-start gap-3 pr-2">
            <img src="/academic_logo.jpg" className="h-20 shrink-0" />

            <div className="break-words">
              <h2 className="font-semibold">
                Event Name:{" "}
                <span className="font-light text-sky-800 hover:text-sky-900">{event?.eventName || "AIG_Event"}</span>
              </h2>

              <h3 className="font-semibold">
                Venue Name:{" "}
                <span className="font-light">{event?.venueName?.venueName || "AIG_Venue"}</span>
              </h3>

              <h4 className="text-xs">
                Event Date: {formatShortDate(event?.startDateTime) || "Start Date"} -{" "}
                {formatShortDate(event?.endDateTime) || "End Date"}
              </h4>
            </div>
          </div>

          {/* CENTER */}
          <div className="text-center">
            <h1 className="text-lg font-bold">
              AIG ACADEMICS FOUNDATION
            </h1>
            <p className="text-sm uppercase">
              Approximate Budget Proposal
            </p>
          </div>

          {/* RIGHT (EMPTY) */}
          <div />
        </div>

        {/* TABLE HEADER */}
        <div className="grid grid-cols-9 rounded text-xs font-bold border-y py-2 px-3 bg-gray-50">
          <div>Date</div>
          <div>Expense Category</div>
          <div className="text-center">Amount</div>
          <div className="text-center">Unit</div>
          <div className="text-center">GST %</div>
          <div className="text-center">GST</div>
          <div className="text-center">Without GST</div>
          <div className="text-right">Final</div>
          <div className="text-right">Action</div>
        </div>

        {categories.map((cat: any, catIndex: number) => {
          const colors = CATEGORY_COLORS[catIndex % CATEGORY_COLORS.length];

          return (
            <div key={cat._id} className="mt-4 border rounded overflow-hidden">

              {/* CATEGORY HEADER */}
              <div className={`grid grid-cols-9 ${colors.header} px-3 py-2 text-sm font-semibold`}>

                {/* EMPTY DATE COLUMN */}
                <div></div>

                {/* CATEGORY UNDER "Expense Category" */}
                <div className="col-span-8">
                  {cat.expenseCategoryName}
                </div>

              </div>

              {/* EXPENSE ROWS */}
              {cat.expenses.map((exp: any) => {
                const isEditing = editingRow === exp._id;

                return (
                  <div
                    key={exp._id}
                    ref={(el) => {
                      rowRefs.current[exp._id] = el;
                    }}
                    className={`grid grid-cols-9 px-3 py-2 text-sm border-t ${isEditing ? "bg-yellow-100 border-yellow-400" : colors.row
                      }`}
                  >

                    {/* DATE */}
                    <div>{formatShortDate(exp.date || "-")}</div>


                    {/* NAME & Description */}
                    <div className="pl-2">
                      <div className="font-medium">
                        {exp?.name || "-"}
                      </div>

                      <div className="text-xs text-gray-500">
                        {exp?.description || "-"}
                      </div>
                    </div>


                    {/* EDIT MODE */}
                    {isEditing ? (
                      <>
                        <input
                          autoFocus
                          value={editValues[exp._id]?.baseAmount}
                          onChange={(e) =>
                            handleChange(exp._id, "baseAmount", Number(e.target.value))
                          }
                          className={`border px-1 text-center outline-none ${isEditing ? "ring-2 ring-yellow-400 border-yellow-500 bg-white" : ""
                            }`}
                        />
                        <input
                          value={editValues[exp._id]?.unit}
                          onChange={(e) =>
                            handleChange(exp._id, "unit", Number(e.target.value))
                          }
                          className={`border px-1 text-center outline-none ${isEditing
                            ? "ring-2 ring-yellow-400 border-yellow-500 bg-white"
                            : ""
                            }`}
                        />

                        <input
                          value={editValues[exp._id]?.gstTax}
                          onChange={(e) =>
                            handleChange(exp._id, "gstTax", Number(e.target.value))
                          }
                          className={`border px-1 text-center outline-none ${isEditing
                            ? "ring-2 ring-yellow-400 border-yellow-500 bg-white"
                            : ""
                            }`}
                        />

                        <div className="text-center">{exp.gstAmount}</div>
                        <div className="text-center">{exp.totalAmountWithoutGst}</div>
                        <div className="text-right">{exp.totalAmountWithGst}</div>

                        {/* ACTION COLUMN */}
                        <div className="flex justify-end gap-2">
                          <Button size="sm" disabled={saving} onClick={() => handleSave(exp)} className="bg-sky-800 hover:bg-sky-900">
                            {saving ? "Saving..." : "Save"}
                          </Button>
                          <X onClick={() => setEditingRow(null)} />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="text-center">{exp.baseAmount}</div>
                        <div className="text-center">{exp.unit}</div>
                        <div className="text-center">{exp.gstTax}%</div>
                        <div className="text-center">{exp.gstAmount}</div>
                        <div className="text-center">{exp.totalAmountWithoutGst}</div>
                        <div className="text-right">{exp.totalAmountWithGst}</div>

                        {/* ACTION COLUMN */}
                        <div className="flex justify-end gap-2">
                          <Pencil onClick={() => startEdit(exp)} />
                          <Trash2 onClick={() => setDeleteId(exp._id)} />
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

              {/* SUBTOTAL */}
              <div className="text-right px-3 py-2 border-t text-sm">
                <p>Amount: {cat.totalAmount}</p>
                <p>GST: {cat.totalGstAmount}</p>
                <p className="font-semibold">
                  Sub Total: {cat.totalAmountWithGst}
                </p>
              </div>
            </div>
          );
        })}

        {/* GRAND TOTAL */}
        <div className="text-right mt-6">
          <p>Total: {totals.totalAmount}</p>
          <p>GST: {totals.totalGstAmount}</p>
          <p className="font-bold">Grand Total: {totals.totalAmountWithGst}</p>
          <AmountInWords amount={totals.totalAmountWithGst} />
        </div>

        {/* TERMS */}
        {note && (
          <div className="bg-yellow-100 border p-3 mt-4 text-xs"
            dangerouslySetInnerHTML={{ __html: note.termAndCondition }}
          />
        )}

        {/* FOOTER */}
        <div className="flex flex-wrap mt-6 text-xs">
          <div className="w-full font-bold mb-1">
            Note:
          </div>

          <div
            className="w-1/2"
            dangerouslySetInnerHTML={{ __html: note?.note || "" }}
          />

          <div
            className="w-1/2 text-right"
            dangerouslySetInnerHTML={{ __html: note?.bankDetail || "" }}
          />
        </div>



        {/* SIGNATURE */}
        <div className="text-left text-xs">
          <p className="mt-6 font-bold">Authorised Signatory - Satyanarayana U</p>
          <p className="font-semibold">General Manager - Operations</p>

        </div>

      </div>

      {/* PDF */}
      <div className="flex justify-center mt-6">
        <Button onClick={handleDownloadPDF} disabled={downloading} className="bg-sky-800 hover:bg-sky-900">
          {downloading ? "Generating PDF..." : "Download PDF"}
        </Button>
      </div>

      {/* DELETE */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Expense?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              {deleting ? "Deleting..." : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  );
}