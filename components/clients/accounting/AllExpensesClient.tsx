"use client";

import { useEffect, useState } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Pencil, Trash2 } from "lucide-react";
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
  const [editingExpense, setEditingExpense] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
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

  const { data: noteData } = useSWR(
    token ? `${process.env.NEXT_PUBLIC_API_URL}/api/note` : null,
    fetcher
  );

  const note = noteData?.data;

  const CATEGORY_ORDER = [
    'room',
    'travel',
    'food & hospitality',
    'entertainment & engagement',
    'miscellaneous',
  ]

  const categories = [...(data?.categories || [])].sort((a: any, b: any) => {
    const aName = (a.expenseCategoryName || '').trim().toLowerCase()

    const bName = (b.expenseCategoryName || '').trim().toLowerCase()

    const aIndex = CATEGORY_ORDER.indexOf(aName)
    const bIndex = CATEGORY_ORDER.indexOf(bName)

    const aKnown = aIndex !== -1
    const bKnown = bIndex !== -1

    // ✅ both predefined
    if (aKnown && bKnown) {
      return aIndex - bIndex
    }

    // ✅ custom categories before Miscellaneous
    if (!aKnown && bName === 'miscellaneous') {
      return -1
    }

    if (aName === 'miscellaneous' && !bKnown) {
      return 1
    }

    // ✅ known categories before custom
    if (aKnown) return -1
    if (bKnown) return 1

    // ✅ alphabetical for custom categories
    return aName.localeCompare(bName)
  });

  const event = data?.event;
  const totals = data?.totals;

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

  const handleDownloadPDF = async (
    showDescription: boolean
  ) => {
    try {
      setDownloading(true);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/all-expenses`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const freshData = await res.json();

      const noteRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/note`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const freshNote = await noteRes.json();

      const blob = await pdf(
        <AllExpensesPDF
          data={{
            ...freshData,
            note: freshNote.data,
          }}
          showDescription={showDescription}
        />
      ).toBlob();

      const fileName = `${freshData?.event?.eventName || "AIG_Event"
        }_expenses_${showDescription ? "with_description" : "without_description"
        }.pdf`;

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
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">All Expenses</h1>

        <Button
          onClick={() => {
            setEditingExpense(null)
            setSheetOpen(true)
          }}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Expense
        </Button>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-[500px] sm:w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingExpense ? 'Edit Expense' : 'Add Expense'}
            </h2>
          </div>

          <AllExpensesForm
            defaultValues={editingExpense}
            onSave={() => {
              setSheetOpen(false)
              setEditingExpense(null)
              mutate()
            }}
          />
        </SheetContent>
      </Sheet>

      <div className="bg-white p-6 border rounded-lg w-full relative">
        <div className="grid grid-cols-3 items-start mb-6">
          <div className="flex items-start gap-3 pr-2">
            {/* Blank logo space */}
            <div className="h-20 w-20 shrink-0" />

            <div className="break-words">
              <h2 className="font-semibold">
                Event Name:{' '}
                <span className="font-light text-sky-800 hover:text-sky-900">
                  {event?.eventName || 'AIG_Event'}
                </span>
              </h2>

              <h3 className="font-semibold">
                Venue Name:{' '}
                <span className="font-light">
                  {event?.venueName?.venueName || 'AIG_Venue'}
                </span>
              </h3>

              <h4 className="text-xs">
                Event Date:{' '}
                {formatShortDate(event?.startDateTime) || 'Start Date'} -{' '}
                {formatShortDate(event?.endDateTime) || 'End Date'}
              </h4>
            </div>
          </div>

          <div className="text-center">
            <h1 className="text-lg font-bold"></h1>
            <p className="text-sm uppercase"></p>
          </div>

          <div />
        </div>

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
          const colors = CATEGORY_COLORS[catIndex % CATEGORY_COLORS.length]

          return (
            <div key={cat._id} className="mt-4 border rounded overflow-hidden">
              <div
                className={`grid grid-cols-9 ${colors.header} px-3 py-2 text-sm font-semibold`}
              >
                <div></div>

                <div className="col-span-8">{cat.expenseCategoryName}</div>
              </div>

              {cat.expenses.map((exp: any) => {
                return (
                  <div
                    key={exp._id}
                    className={`grid grid-cols-9 px-3 py-2 text-sm border-t ${colors.row}`}
                  >
                    <div>{formatShortDate(exp.date || '-')}</div>

                    <div className="pl-2">
                      <div className="font-medium">{exp?.name || '-'}</div>

                      <div className="text-xs text-gray-500">
                        {exp?.description || '-'}
                      </div>
                    </div>

                    <div className="text-center">{exp.baseAmount}</div>
                    <div className="text-center">{exp.unit}</div>
                    <div className="text-center">{exp.gstTax}%</div>
                    <div className="text-center">{exp.gstAmount}</div>
                    <div className="text-center">
                      {exp.totalAmountWithoutGst}
                    </div>
                    <div className="text-right">{exp.totalAmountWithGst}</div>

                    <div className="flex justify-end gap-2">
                      <Pencil
                        className="cursor-pointer"
                        onClick={() => {
                          setEditingExpense({
                            ...exp,

                            // ✅ category select value
                            expenseCategoryId: cat._id,

                            // ✅ IMPORTANT
                            expenseHeadName: exp.name,
                          })

                          setSheetOpen(true)
                        }}
                      />

                      <Trash2
                        className="cursor-pointer"
                        onClick={() => setDeleteId(exp._id)}
                      />
                    </div>
                  </div>
                )
              })}

              <div className="grid grid-cols-9 px-3 py-3 border-t bg-white font-semibold text-sm">
                <div></div>

                <div>Total</div>

                <div className="text-center">
                  {cat.expenses.reduce(
                    (sum: number, exp: any) =>
                      sum + Number(exp.baseAmount || 0),
                    0,
                  )}
                </div>

                <div></div>

                <div></div>
                <div className="text-center">{cat.totalGstAmount}</div>

                <div></div>

                <div className="text-right font-bold">
                  {cat.totalAmountWithGst}
                </div>

                <div></div>
              </div>
            </div>
          )
        })}

        <div className="text-right mt-6">
          <p>Total: {totals.totalAmount}</p>
          <p>GST: {totals.totalGstAmount}</p>
          <p className="font-bold">Grand Total: {totals.totalAmountWithGst}</p>
          <AmountInWords amount={totals.totalAmountWithGst} />
        </div>

        {note && (
          <div
            className="bg-yellow-100 border p-3 mt-4 text-xs"
            dangerouslySetInnerHTML={{ __html: note.termAndCondition }}
          />
        )}

        <div className="flex flex-wrap mt-6 text-xs">
          <div className="w-full font-bold mb-1">Note:</div>

          <div
            className="w-1/2"
            dangerouslySetInnerHTML={{ __html: note?.note || '' }}
          />

          <div
            className="w-1/2 text-right"
            dangerouslySetInnerHTML={{ __html: note?.bankDetail || '' }}
          />
        </div>

        <div className="text-left text-xs">
          <p className="mt-6 font-bold">
            Authorised Signatory - Satyanarayana U
          </p>
          <p className="font-semibold">General Manager - Operations</p>
        </div>
      </div>

      <div className="flex justify-center mt-6">
        <div className="flex justify-center gap-4 mt-6">
          <Button
            onClick={() => handleDownloadPDF(true)}
            disabled={downloading}
            className="bg-sky-800 hover:bg-sky-900"
          >
            {downloading ? 'Generating PDF...' : 'Download With Narration'}
          </Button>

          <Button
            onClick={() => handleDownloadPDF(false)}
            disabled={downloading}
            variant="outline"
          >
            {downloading ? 'Generating PDF...' : 'Download Without Narration'}
          </Button>
        </div>
      </div>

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

            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleting ? 'Deleting...' : 'Confirm'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}