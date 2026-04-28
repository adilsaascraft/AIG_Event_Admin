"use client";

import { useEffect, useState } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import {
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";
import { fetcher } from "@/lib/fetcher";
import { toast } from "sonner";
import AllExpensesForm from "@/components/forms/accounting/AllExpensesForm";
import { PDFDownloadLink } from "@react-pdf/renderer";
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
import { getIndianFormattedDate } from "@/lib/formatIndianDate";

export default function AllExpensesClient({ eventId }: { eventId: string }) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<any>({});
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});
  const [token, setToken] = useState<string | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);

  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, []);

  const { data, mutate } = useSWR(
    token
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/all-expenses`
      : null,
    fetcher
  );

  // ✅ SAFE DATA ACCESS
  const categories = data?.categories || [];
  const event = data?.event;
  const totals = data?.totals;

  // ✅ EXPAND ALL DEFAULT (ONLY FIRST TIME)
  useEffect(() => {
    if (!initialized && categories.length) {
      const expanded: Record<string, boolean> = {};

      for (const cat of categories) {
        expanded[cat._id] = true;
      }

      setOpenCategories(expanded);
      setInitialized(true);
    }
  }, [categories, initialized]);

  // ================= TOGGLE =================
  const toggleCategory = (id: string) => {
    setOpenCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // ================= EDIT =================
  const startEdit = (exp: any, catId: string) => {
    setOpenCategories((prev) => ({ ...prev, [catId]: true }));
    setEditingRow(exp._id);
    setEditValues({
      [exp._id]: {
        baseAmount: exp.baseAmount,
        unit: exp.unit,
        gstTax: exp.gstTax,
      },
    });
  };

  const handleChange = (id: string, key: string, value: number) => {
    setEditValues((p: any) => ({
      ...p,
      [id]: {
        ...p[id],
        [key]: value,
      },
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

      toast.success("Updated");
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
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) throw new Error();

      toast.success("Deleted");
      setDeleteId(null);
      mutate();
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  // ✅ KEEP RETURN AFTER ALL HOOKS
  if (!data) {
    return (
      <div className="p-4 space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-5 bg-gray-200 animate-pulse rounded" />
        ))}
      </div>
    );
  }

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
            <h2 className="text-xl font-semibold">Add All Expenses
            </h2>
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
      <div className="bg-white p-3 border rounded-lg">

        <div className="text-center flex flex-col items-center justify-center mb-10">
          {/* EVENT */}
          <h2 className="font-bold">
            {event?.eventName || "Event Name"}
          </h2>

          <p>
            {event?.startDateTime && event?.endDateTime
              ? `${getIndianFormattedDate(new Date(event.startDateTime))} → ${getIndianFormattedDate(new Date(event.endDateTime))}`
              : "Dates not available"}
          </p>
        </div>

        {/* HEADER */}
        <div className="grid grid-cols-8 text-xs font-semibold border-b pb-2">
          <div>Expense Category/Head</div>
          <div className="text-center">Amount Per Unit</div>
          <div className="text-center">Unit</div>
          <div className="text-center">GST %</div>
          <div className="text-center">GST Amount</div>
          <div className="text-center">Without GST Amount</div>
          <div className="text-right">Final Amount</div>
          <div className="text-right">Action</div>
        </div>

        {categories.map((cat: any) => (
          <div key={cat._id} className="mt-4 border rounded">

            {/* CATEGORY */}
            <div
              className="flex justify-between px-3 py-2 bg-gray-100 cursor-pointer"
              onClick={() => toggleCategory(cat._id)}
            >
              <span className="font-semibold text-sm">
                {cat.expenseCategoryName}
              </span>
              {openCategories[cat._id] ? <ChevronUp /> : <ChevronDown />}
            </div>

            {/* ROWS */}
            {openCategories[cat._id] &&
              cat.expenses.map((exp: any) => {
                const isEditing = editingRow === exp._id;

                return (
                  <div
                    key={exp._id}
                    className={`grid grid-cols-8 px-3 py-3 border-t text-sm items-center gap-2 ${isEditing ? "bg-sky-50 border-sky-200" : ""
                      }`}
                  >
                    <div>{exp.name}</div>

                    {isEditing ? (
                      <>
                        <input
                          value={editValues[exp._id]?.baseAmount}
                          onChange={(e) =>
                            handleChange(exp._id, "baseAmount", Number(e.target.value))
                          }
                          className="border rounded px-2 py-1 text-center focus:ring-1 focus:ring-sky-800"
                        />

                        <input
                          value={editValues[exp._id]?.unit}
                          onChange={(e) =>
                            handleChange(exp._id, "unit", Number(e.target.value))
                          }
                          className="border rounded px-2 py-1 text-center focus:ring-1 focus:ring-sky-800"
                        />

                        <input
                          value={editValues[exp._id]?.gstTax}
                          onChange={(e) =>
                            handleChange(exp._id, "gstTax", Number(e.target.value))
                          }
                          className="border rounded px-2 py-1 text-center focus:ring-1 focus:ring-sky-800"
                        />

                        <div className="text-center"> {exp.gstAmount}</div>
                        <div className="text-center"> {exp.totalAmountWithoutGst}</div>
                        <div className="text-right"> {exp.totalAmountWithGst}</div>

                        <div className="flex justify-end items-center gap-3">
                          <Button
                            size="sm"
                            onClick={() => handleSave(exp)}
                            className="bg-sky-800 hover:bg-sky-900 text-white"
                          >
                            {saving ? "Saving..." : "Save"}
                          </Button>
                          <X onClick={() => setEditingRow(null)} className="cursor-pointer" />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="text-center"> {exp.baseAmount}</div>
                        <div className="text-center">{exp.unit}</div>
                        <div className="text-center">{exp.gstTax}%</div>
                        <div className="text-center"> {exp.gstAmount}</div>
                        <div className="text-center"> {exp.totalAmountWithoutGst}</div>
                        <div className="text-right"> {exp.totalAmountWithGst}</div>

                        <div className="flex justify-end items-center gap-3">
                          <Pencil
                            onClick={() => startEdit(exp, cat._id)}
                            className="cursor-pointer hover:text-sky-800"
                          />
                          <Trash2
                            onClick={() => setDeleteId(exp._id)}
                            className="cursor-pointer text-red-500 hover:text-red-600"
                          />
                        </div>
                      </>
                    )}
                  </div>
                );
              })}

            {/* SUBTOTAL */}
            {openCategories[cat._id] && (
              <div className="flex justify-end px-3 py-2 border-t text-sm">
                <div className="text-right">
                  <p>Amount:  {cat.totalAmount}</p>
                  <p>GST:  {cat.totalGstAmount}</p>
                  <p className="font-semibold">
                    Sub Total:  {cat.totalAmountWithGst}
                  </p>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* DIVIDER */}
        <div className="relative my-3 pb-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-b border-black" />
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex flex-col md:flex-row justify-between gap-6 text-sm">

          <div className="max-w-md space-y-1">
            <p className="text-md font-semibold tracking-wide text-gray-500 uppercase">
              Note:-
            </p>
            <p className="text-gray-600 leading-relaxed">
              This statement summarizes all expenses incurred during{" "}
              <span className="font-semibold text-gray-800">
                {event?.eventName || "Event"}
              </span>.
            </p>
          </div>

          <div className="w-[300px] bg-gray-50 rounded-xl p-4 border border-gray-200 shadow-sm">
            <div className="flex justify-between text-gray-600">
              <span>Total Amount :</span>
              <span> {totals.totalAmount}</span>
            </div>
            <div className="flex justify-between text-gray-600 mt-1">
              <span>GST Amount :</span>
              <span> {totals.totalGstAmount}</span>
            </div>

            <div className="border-t border-gray-200 my-2" />

            <div className="flex justify-between font-semibold text-base text-gray-900">
              <span>Grand Total :</span>
              <span> {totals.totalAmountWithGst}</span>
            </div>
            <AmountInWords amount={totals.totalAmountWithGst} className="mt-2" />
          </div>

        </div>
      </div>

      {/* PDF DOWNLOAD */}
      <div className="flex justify-center mt-6">
        <PDFDownloadLink
          document={<AllExpensesPDF data={data} />}
          fileName={`${event?.eventName
              ? event.eventName.replace(/\s+/g, "_")
              : "event"
            }_expenses.pdf`}
        >
          {({ loading }) => (
            <Button className="bg-sky-800 hover:bg-sky-900 text-white">
              {loading ? "Generating..." : "Download PDF"}
            </Button>
          )}
        </PDFDownloadLink>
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