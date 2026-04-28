"use client";

import { useRef, useState, useMemo } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import AddExhibitorForm from "@/components/forms/exhibitor/AddExhibitorForm";
import { DataTable } from "@/components/DataTable";
import { AddExhibitorValues } from "@/validations/exhibitorSchema";
import { ColumnDef } from "@tanstack/react-table";

import {
  Eye,
  Share2,
  Mail,
  MessageSquare,
  FileDown,
  Copy,
  Building2,
  MapPin,
  Tag,
  Layers3,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

import { toast } from "sonner";
import { fetchClient } from '@/lib/fetchClient'
import { fetcher } from "@/lib/fetcher";
import EntitySkeleton from "../../EntitySkeleton";
import { getIndianFormattedDate } from "@/lib/formatIndianDate";
import * as htmlToImage from "html-to-image";

// tabs
const tabs = ["Active", "Inactive", "All", "Trash"] as const;

export default function AllExhibitorClient({ eventId }: { eventId: string }) {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Active");
  const [sheetOpen, setSheetOpen] = useState(false);

  const [editingExhibitor, setEditingExhibitor] =
    useState<AddExhibitorValues & { _id?: string } | null>(null);

  const [showCardDialog, setShowCardDialog] = useState(false);
  const [selectedExhibitor, setSelectedExhibitor] = useState<any | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/exhibitors`,
    fetcher
  );

  const exhibitors: (AddExhibitorValues & {
    _id: string;
  })[] = useMemo(() => data?.data ?? [], [data]);

  const handleAdd = () => {
    setEditingExhibitor(null);
    setSheetOpen(true);
  };

  const handleEdit = (exhibitor: any) => {
    setEditingExhibitor(exhibitor);
    setSheetOpen(true);
  };

  const handleFormSaved = async () => {
    setSheetOpen(false);
    setEditingExhibitor(null);
    await mutate();
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/exhibitors/${id}`,
        { method: "DELETE" }
      );
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Delete failed");

      toast("Exhibitor deleted successfully!", {
        description: getIndianFormattedDate(),
      });
      await mutate();
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  const handleOpenCard = (exhibitor: any) => {
    setSelectedExhibitor(exhibitor);
    setShowCardDialog(true);
  };

  const buildShareText = (s: any) =>
    `Exhibitor: ${s.exhibitorName || ""}\nEvent: ${
      s.eventId?.eventName || ""
    }\nEmail: ${s.email || ""}\nPassword: ${s.plainPassword || ""}`;

  const downloadCardAsPng = async () => {
    if (!cardRef.current || !selectedExhibitor) return;
    try {
      const dataUrl = await (htmlToImage as any).toPng(cardRef.current, {
        cacheBust: true,
      });
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `${(selectedExhibitor.exhibitorName || "exhibitor").replace(
        /\s+/g,
        "_"
      )}-card.png`;
      link.click();
      toast.success("Card downloaded as PNG ✅");
    } catch (err) {
      console.error(err);
      toast.error("Failed to download card ❌");
    }
  };

  const shareOnWhatsapp = () => {
    if (!selectedExhibitor) return;
    const text = buildShareText(selectedExhibitor);
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  const shareOnGmail = () => {
    if (!selectedExhibitor) return;
    const subject = `Exhibitor Login Credentials - ${
      selectedExhibitor.exhibitorName || ""
    }`;
    const body = `${buildShareText(selectedExhibitor)}`;
    const url = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    window.open(url, "_blank");
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied!");
    } catch {
      toast.error("Copy failed");
    }
  };

  // --- Table columns ---
  const columns: ColumnDef<any>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },

    // NAME COLUMN
    {
      accessorKey: "exhibitorName",
      header: sortableHeader("Exhibitor Name"),
      cell: ({ row }) => {
        const s = row.original;
        return (
          <div className="font-medium">{s.exhibitorName}</div>
        );
      },
    },

    {
      accessorKey: "contactPersonName",
      header: sortableHeader("Contact Person"),
      cell: ({ row }) => (
        <span className="font-medium">{row.original.contactPersonName}</span>
      ),
    },

    {
      accessorKey: "mobile",
      header: sortableHeader("Mobile"),
      cell: ({ row }) => (
        <span className="font-medium">{row.original.mobile}</span>
      ),
    },

    {
      accessorKey: "email",
      header: sortableHeader("Email"),
      cell: ({ row }) => (
        <span className="font-medium">{row.original.email}</span>
      ),
    },

    {
      id: "password",
      header: "More Details",
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleOpenCard(row.original)}
        >
          <Eye className="h-4 w-4 text-sky-700" />
        </Button>
      ),
    },

    {
      accessorKey: "status",
      header: sortableHeader("Status"),
      cell: ({ row }) => {
        const type = row.original.status;
        const isActive = type === "Active";
        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              isActive
                ? "text-green-800 bg-green-100"
                : "text-red-800 bg-red-100"
            }`}
          >
            {isActive ? "Active" : "Inactive"}
          </span>
        );
      },
    },

    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEdit(row.original)}
          >
            Edit
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button className="bg-sky-800 hover:bg-sky-900 text-white" size="sm">
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete{" "}
                  <span className="font-semibold">
                    {row.original.exhibitorName}
                  </span>
                  .
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-red-700 hover:bg-red-800 text-white"
                  onClick={() => handleDelete(row.original._id)}
                >
                  Confirm
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      ),
    },
  ];

  const filtered = useMemo(() => {
    switch (activeTab) {
      case "Active":
        return exhibitors.filter((o) => o.status === "Active");
      case "Inactive":
        return exhibitors.filter((o) => o.status === "Inactive");
      case "Trash":
        return exhibitors.filter((o) => o.status === "Trash");
      default:
        return exhibitors;
    }
  }, [activeTab, exhibitors]);

  if (isLoading) return <EntitySkeleton title="Exhibitors" />;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">All Exhibitors</h1>
        <Button
          onClick={handleAdd}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Exhibitor
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 mb-4 text-sm border-b">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 border-b-2 ${
              tab === activeTab
                ? "border-sky-800 text-sky-800 font-semibold"
                : "border-transparent"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Table */}
      <DataTable data={filtered} columns={columns} />

      {/* Sheet for Add/Edit */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-[600px]">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingExhibitor ? "Edit Exhibitor" : "Add Exhibitor"}
            </h2>
          </div>
          <AddExhibitorForm
            eventId={eventId}
            defaultValues={editingExhibitor || undefined}
            onSave={handleFormSaved}
          />
        </SheetContent>
      </Sheet>

      {/* Exhibitor Card Dialog */}
      <Dialog open={showCardDialog} onOpenChange={setShowCardDialog}>
        <DialogContent className="sm:max-w-lg">
          {selectedExhibitor && (
            <div className="space-y-3">
              <div
                ref={cardRef}
                className="rounded-lg border p-3 bg-white shadow-md"
              >
                <div className="text-center">
                  <p className="text-sm text-gray-500">Event Name</p>
                  <h3 className="text-lg font-semibold text-sky-800">
                    {selectedExhibitor.eventId?.eventName || "N/A"}
                  </h3>
                </div>

                {/* Credentials */}
                <div className="mt-3 border rounded-md p-3 bg-gray-50">
                  <p className="text-xs text-gray-500 mb-1">Login Credentials</p>

                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm">Email</p>
                      <p className="font-medium">{selectedExhibitor.email}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        copyToClipboard(selectedExhibitor.email || "")
                      }
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="mt-3 flex justify-between items-center">
                    <div>
                      <p className="text-sm">Password</p>
                      <p className="font-medium">
                        {selectedExhibitor.plainPassword || "—"}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        copyToClipboard(
                          selectedExhibitor.plainPassword || ""
                        )
                      }
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Booth & Category */}
                <div className="mt-3 border rounded-md p-3 bg-gray-50 space-y-3">
                  <p className="text-xs text-gray-500">
                    Exhibitor Booth & Category
                  </p>

                  <div className="flex items-center gap-3">
                    <Building2 className="w-4 h-4 text-sky-600" />
                    <div>
                      <div className="text-xs text-gray-500">Booth</div>
                      <div className="font-medium">
                        {selectedExhibitor.exhibitorBooth?.booth || "N/A"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-sky-600" />
                    <div>
                      <div className="text-xs text-gray-500">Hall</div>
                      <div className="font-medium">
                        {selectedExhibitor.exhibitorBooth?.hall || "N/A"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Layers3 className="w-4 h-4 text-sky-600" />
                    <div>
                      <div className="text-xs text-gray-500">Stall Type</div>
                      <div className="font-medium">
                        {selectedExhibitor.exhibitorBooth?.stallType || "N/A"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Tag className="w-4 h-4 text-sky-600" />
                    <div>
                      <div className="text-xs text-gray-500">Category</div>
                      <div className="font-medium">
                        {selectedExhibitor.exhibitorCategory || "N/A"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Share / Download */}
              <div className="flex justify-end">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Share2 className="w-4 h-4 mr-2" /> Share
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={downloadCardAsPng}>
                      <FileDown className="w-4 h-4 mr-2" /> Download PNG
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={shareOnWhatsapp}>
                      <MessageSquare className="w-4 h-4 mr-2" /> WhatsApp
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={shareOnGmail}>
                      <Mail className="w-4 h-4 mr-2" /> Gmail
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// helper for sortable header
function sortableHeader(label: string) {
  const HeaderComponent = ({ column }: any) => {
    const sorted = column.getIsSorted();
    return (
      <Button variant="ghost" onClick={() => column.toggleSorting(sorted === "asc")}>
        {label}
        {sorted === "asc" && <ArrowUp className="h-4 w-4 ml-2" />}
        {sorted === "desc" && <ArrowDown className="h-4 w-4 ml-2" />}
        {!sorted && <ArrowUpDown className="h-4 w-4 ml-2" />}
      </Button>
    );
  };
  HeaderComponent.displayName = `SortableHeader(${label})`;
  return HeaderComponent;
}
