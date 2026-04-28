"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DataTable } from "@/components/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown, Eye } from "lucide-react";

/* =====================================================
   TYPES
===================================================== */

type CoAuthor = {
  name: string;
  designation: string;
  institution: string;
};

type AbstractRow = {
  _id: string;
  abstractNumber: string;
  presenterName: string;
  presenterEmail: string;
  title: string;
  abstract: string;
  abstractType: string;
  category: string;
  status: "Active" | "Inactive" | "Trash";
  coAuthors: CoAuthor[];
};

/* =====================================================
   DUMMY DATA
===================================================== */

const dummyAbstracts: AbstractRow[] = [
  {
    _id: "1",
    abstractNumber: "ABS-001",
    presenterName: "Dr. Ananya Sharma",
    presenterEmail: "ananya.sharma@medcollege.edu.in",
    title:
      "Clinical Outcomes and Complications of Percutaneous Nephrolithotomy in Patients with Large Renal Calculi: A Prospective Observational Study",
    abstract:`Background  Renal calculi remain a significant cause of morbidity worldwide, particularly in patients presenting with large or complex stones. Percutaneous nephrolithotomy (PCNL) is considered the treatment of choice for renal stones larger than 2 cm. Despite its widespread use, PCNL is associated with procedure-related complications, and outcomes may vary depending on patient factors and stone characteristics. Evaluating clinical outcomes and complications is essential to optimize patient selection and improve surgical results.

Objectives: The primary objective of this study was to assess the stone-free rate following PCNL in patients with large renal calculi. Secondary objectives included evaluating intraoperative and postoperative complications and identifying factors associated with adverse outcomes.

Methods: This prospective observational study was conducted in the Department of Urology at a tertiary care teaching hospital over a period of 18 months. A total of 100 patients aged 18–65 years with renal calculi measuring ≥2 cm were included. Patients with active urinary tract infection, bleeding disorders, or severe comorbid illness were excluded. Preoperative evaluation included ultrasonography, non-contrast computed tomography of the kidney, ureter, and bladder, and routine laboratory investigations. PCNL was performed under general anesthesia using standard techniques. Postoperative assessment included imaging to determine stone clearance and monitoring for complications such as bleeding, fever, sepsis, and injury to adjacent organs.

Results: The mean age of the study population was 42.6 ± 11.8 years, with a male predominance (68%). The overall stone-free rate after a single PCNL procedure was 82%. Residual stones were managed with auxiliary procedures including extracorporeal shock wave lithotripsy or secondary PCNL. Intraoperative complications included significant bleeding requiring transfusion in 6% of patients and pelvicalyceal perforation in 4%. Postoperative fever was observed in 18% of patients, while sepsis occurred in 3%. Longer operative time and higher stone burden were significantly associated with increased complication rates (p < 0.05).

Conclusion: PCNL is an effective and safe modality for the management of large renal calculi, offering a high stone-free rate with acceptable morbidity. Careful patient selection, meticulous surgical technique, and prompt management of complications are crucial to achieving favorable outcomes. Further multicenter studies with larger sample sizes are recommended to validate these findings and refine risk stratification.`,
    abstractType: "Oral",
    category: "Clinical Research",
    status: "Active",
    coAuthors: [
      {
        name: "Dr. Rahul Mehta",
        designation: "Senior Resident",
        institution: "ABC Medical College",
      },
      {
        name: "Dr. S. K. Verma",
        designation: "Professor",
        institution: "ABC Medical College",
      },
    ],
  },
  {
    _id: "2",
    abstractNumber: "ABS-002",
    presenterName: "Dr. Rohan Iyer",
    presenterEmail: "rohan.iyer@medcollege.edu.in",
    title:
      "Clinical Profile and Outcome of Neonatal Sepsis in a Tertiary Care Center",
    abstract:
      "Background: Neonatal sepsis is a major cause of mortality.\n\nObjectives: To study risk factors and outcomes.\n\nMethods: Prospective study on 80 neonates.\n\nResults: Mortality of 12%.\n\nConclusion: Early recognition improves outcomes.",
    abstractType: "Poster",
    category: "Pediatrics",
    status: "Inactive",
    coAuthors: [
      {
        name: "Dr. Neha Kulkarni",
        designation: "Assistant Professor",
        institution: "XYZ Medical College",
      },
    ],
  },
];

/* =====================================================
   COMPONENT
===================================================== */

export default function OrganizerClient() {
  const [activeTab] = useState<
    "Active" | "Inactive" | "All" | "Trash"
  >("Active");

  const [selectedAbstract, setSelectedAbstract] =
    useState<AbstractRow | null>(null);

  /* ---------------- Columns ---------------- */

  const columns: ColumnDef<AbstractRow>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(v) =>
            table.toggleAllPageRowsSelected(!!v)
          }
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) =>
            row.toggleSelected(!!v)
          }
        />
      ),
    },
    {
      accessorKey: "abstractNumber",
      header: sortableHeader("Abstract No"),
    },
    {
      accessorKey: "presenterName",
      header: sortableHeader("Presenter"),
    },
    {
      accessorKey: "title",
      header: sortableHeader("Title"),
    },
    {
      accessorKey: "abstract",
      header: "Abstract",
      cell: ({ row }) => (
        <span className="line-clamp-2 text-sm text-muted-foreground">
          {row.original.abstract}
        </span>
      ),
    },
    {
      accessorKey: "abstractType",
      header: sortableHeader("Type"),
    },
    {
      accessorKey: "category",
      header: sortableHeader("Category"),
    },
    {
      accessorKey: "status",
      header: sortableHeader("Status"),
    },
    {
      id: "actions",
      header: "View Full Abstract",
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSelectedAbstract(row.original)}
        >
          <Eye className="w-4 h-4 text-sky-700" />
        </Button>
      ),
    },
  ];

  /* ---------------- Filtering ---------------- */

  const filteredAbstracts = useMemo(() => {
    switch (activeTab) {
      case "Active":
        return dummyAbstracts.filter(
          (a) => a.status === "Active"
        );
      case "Inactive":
        return dummyAbstracts.filter(
          (a) => a.status === "Inactive"
        );
      case "Trash":
        return dummyAbstracts.filter(
          (a) => a.status === "Trash"
        );
      default:
        return dummyAbstracts;
    }
  }, [activeTab]);

  /* ---------------- UI ---------------- */

  return (
    <div className="bg-background text-foreground">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">
          All Abstracts
        </h1>
      </div>

      <DataTable
        data={filteredAbstracts}
        columns={columns}
      />

      {/* ================= VIEW ABSTRACT MODAL ================= */}
      <Dialog
        open={!!selectedAbstract}
        onOpenChange={() => setSelectedAbstract(null)}
      >
        <DialogContent className="pt-12 max-w-3xl max-h-[85vh] overflow-y-auto">
          {selectedAbstract && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {selectedAbstract.abstractNumber} —{" "}
                  {selectedAbstract.title}
                </DialogTitle>
              </DialogHeader>

              {/* Author */}
              <div className="text-sm">
                <strong>Presenter:</strong>{" "}
                {selectedAbstract.presenterName} (
                {selectedAbstract.presenterEmail})
              </div>

              {/* Co-authors */}
              <div>
                <h3 className="font-semibold mt-4 mb-2">
                  Co-Authors
                </h3>
                {selectedAbstract.coAuthors.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No co-authors
                  </p>
                ) : (
                  <ul className="space-y-1 text-sm">
                    {selectedAbstract.coAuthors.map(
                      (c, idx) => (
                        <li key={idx}>
                          • {c.name} — {c.designation},{" "}
                          {c.institution}
                        </li>
                      )
                    )}
                  </ul>
                )}
              </div>

              {/* Abstract Content */}
              <div>
                <h3 className="font-semibold mt-4 mb-2">
                  Abstract
                </h3>
                <pre className="whitespace-pre-wrap text-sm bg-muted p-4 rounded-md">
                  {selectedAbstract.abstract}
                </pre>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* =====================================================
   Sortable Header Helper
===================================================== */

function sortableHeader(label: string) {
  const HeaderComponent = ({ column }: any) => {
    const sorted = column.getIsSorted();
    return (
      <Button
        variant="ghost"
        onClick={() =>
          column.toggleSorting(sorted === "asc")
        }
      >
        {label}
        {sorted === "asc" && (
          <ArrowUp className="h-4 w-4 ml-2" />
        )}
        {sorted === "desc" && (
          <ArrowDown className="h-4 w-4 ml-2" />
        )}
        {!sorted && (
          <ArrowUpDown className="h-4 w-4 ml-2" />
        )}
      </Button>
    );
  };

  HeaderComponent.displayName = `SortableHeader(${label})`;
  return HeaderComponent;
}
