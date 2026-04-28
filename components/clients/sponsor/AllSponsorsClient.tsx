"use client";

import { useRef, useState, useMemo } from "react";
import useSWR from "swr";
import Image from "next/image";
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
import AddSponsorForm from "@/components/forms/sponsor/AddSponsorForm";
import { DataTable } from "@/components/DataTable";
import { AddSponsorValues } from "@/validations/sponsorSchema";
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
const tabs = ["Active", "Inactive", "All"] as const;

export default function AllSponsorClient({ eventId }: { eventId: string }) {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Active");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingSponsor, setEditingSponsor] =
    useState<AddSponsorValues & { _id?: string } | null>(null);

  const [showCardDialog, setShowCardDialog] = useState(false);
  const [selectedSponsor, setSelectedSponsor] = useState<any | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const { data, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/sponsors`,
    fetcher
  );

  const sponsors: (AddSponsorValues & {
    _id: string;
    plainPassword?: string;
    sponsorImage?: string;
  })[] = useMemo(() => data?.data ?? [], [data]);

  const handleAdd = () => {
    setEditingSponsor(null);
    setSheetOpen(true);
  };

  const handleEdit = (sponsor: any) => {
    setEditingSponsor(sponsor);
    setSheetOpen(true);
  };

  const handleFormSaved = async () => {
    setSheetOpen(false);
    setEditingSponsor(null);
    await mutate();
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetchClient(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/sponsors/${id}`,
        { method: "DELETE" }
      );
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Delete failed");

      toast.warning("Sponsor deleted successfully!", {
        description: getIndianFormattedDate(),
      });
      await mutate();
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  const handleOpenCard = (sponsor: any) => {
    setSelectedSponsor(sponsor);
    setShowCardDialog(true);
  };

  const buildShareText = (s: any) =>
    `Sponsor: ${s.sponsorName || ""}\nEvent: ${s.eventId?.eventName || ""
    }\nEmail: ${s.email || ""}\nPassword: ${s.plainPassword || ""} \nLogin_URL: https://sponsor.aigacademics.com`;

  const downloadCardAsPng = async () => {
    if (!cardRef.current || !selectedSponsor) return;
    try {
      const dataUrl = await (htmlToImage as any).toPng(cardRef.current, {
        cacheBust: true,
      });
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `${(selectedSponsor.sponsorName || "sponsor").replace(
        /\s+/g,
        "_"
      )}-card.png`;
      link.click();
      toast.success("Card downloaded as PNG ✅");
    } catch (err) {
      console.error("Export error:", err);
      toast.error("Failed to download card ❌");
    }
  };

  const shareOnWhatsapp = () => {
    if (!selectedSponsor) return;
    const text = buildShareText(selectedSponsor);
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  const shareOnGmail = () => {
    if (!selectedSponsor) return;
    const subject = `Sponsor Login Credentials - ${selectedSponsor.sponsorName || ""
      }`;
    const body = `${buildShareText(selectedSponsor)}`;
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
    {
      accessorKey: "sponsorName",
      header: sortableHeader("Sponsor Name"),
    },
    {
      accessorKey: "contactPersonName",
      header: sortableHeader("Contact Person Name"),
      cell: ({ row }) => {
        return (
          <span className="text-extrabold font-medium">{row.original.contactPersonName}</span>
        )
      }
    },
    {
      accessorKey: "mobile",
      header: sortableHeader("Mobile No."),
      cell: ({ row }) => {
        return (
          <span className="text-extrabold font-medium">{row.original.mobile}</span>
        )
      }
    },
    {
      accessorKey: "email",
      header: sortableHeader("Email"),
      cell: ({ row }) => {
        return (
          <span className="text-extrabold font-medium">{row.original.email}</span>
        )
      }
    },
    {
      id: "password",
      header: "Login Credential",
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleOpenCard(row.original)}
          aria-label="View credentials"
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
            className={`px-3 py-1 rounded-full text-xs font-medium ${isActive ? "text-green-800 hover:text-green-900 bg-green-100 hover:bg-green-200"
                : "text-red-800 hover:text-red-900 bg-red-100 hover:bg-red-200"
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
              <Button
                className="bg-sky-800 hover:bg-sky-900 text-white"
                size="sm"
              >
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. It will permanently delete{" "}
                  <span className="font-semibold">
                    {row.original.sponsorName}
                  </span>
                  .
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-red-600 hover:bg-red-700 text-white"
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

  const filteredSponsors = useMemo(() => {
    switch (activeTab) {
      case "Active":
        return sponsors.filter((o) => o.status === "Active");
      case "Inactive":
        return sponsors.filter((o) => o.status === "Inactive");
      default:
        return sponsors;
    }
  }, [activeTab, sponsors]);

  if (isLoading) return <EntitySkeleton title="Your Sponsors" />;

  return (
    <div className="bg-background text-foreground">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">All Sponsors</h1>
        <Button
          onClick={handleAdd}
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          + Add Sponsor
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 mb-4 text-sm text-gray-600 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 border-b-2 transition-colors duration-200 cursor-pointer ${tab === activeTab
                ? "border-[#035D8A] text-[#035D8A] font-semibold"
                : "border-transparent dark:hover:text-foreground hover:text-black"
              }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Table */}
      <DataTable data={filteredSponsors} columns={columns} />

      {/* Sheet for Add/Edit */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="right"
          className="w-[500px] sm:w-[600px] flex-1 overflow-y-auto custom-scroll"
        >
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">
              {editingSponsor ? "Edit Sponsor" : "Add Sponsor"}
            </h2>
          </div>
          <div>
            <AddSponsorForm
              eventId={eventId}
              defaultValues={editingSponsor || undefined}
              onSave={handleFormSaved}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Dialog: Sponsor Card */}
      <Dialog open={showCardDialog} onOpenChange={setShowCardDialog}>
        <DialogContent className="sm:max-w-lg">
          {selectedSponsor && (
            <div className="space-y-3">
              <div
                ref={cardRef}
                className="rounded-lg border p-3 bg-white text-left shadow-md"
              >
                <div className="text-center">
                  <p className="text-sm text-gray-500">Event Name</p>
                  <h3 className="text-lg font-semibold text-sky-800 hover:text-sky-900">
                    {selectedSponsor.eventId?.eventName || "N/A"}
                  </h3>
                </div>

                <div className="mt-3 p-4 border rounded-md bg-gray-50 flex flex-col items-center justify-center">
                  <p className="text-xs text-gray-500 mb-1">Sponsor Name</p>
                  <h4 className="text-lg font-semibold text-sky-800 text-center">
                    {selectedSponsor.sponsorName}
                  </h4>
                </div>

                {/* Credentials */}
                <div className="mt-3 border rounded-md p-3 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500">Login Credentials</p>
                      <p className="text-sm text-gray-800">Email</p>
                      <p className="font-medium">{selectedSponsor.email}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(selectedSponsor.email)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-800">Password</p>
                      <p className="font-medium">
                        {selectedSponsor.plainPassword || "—"}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        copyToClipboard(selectedSponsor.plainPassword || "")
                      }
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Share / Download */}
              <div className="flex items-center justify-between">
                <div />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <Share2 className="w-4 h-4" /> Share
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={downloadCardAsPng}>
                      <FileDown className="w-4 h-4 mr-2" /> Download as PNG
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={shareOnWhatsapp}>
                      <MessageSquare className="w-4 h-4 mr-2" /> Share on
                      WhatsApp
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={shareOnGmail}>
                      <Mail className="w-4 h-4 mr-2" /> Share on Gmail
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
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(sorted === "asc")}
      >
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
