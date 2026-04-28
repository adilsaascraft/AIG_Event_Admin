"use client";

import { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { SlabOption } from "@/types/slab";
import { cn } from "@/lib/utils";
import { Input, Button } from "@/lib/imports";
import { Edit } from "lucide-react";

interface Props {
  slabs: SlabOption[];
  form: UseFormReturn<any>;
}

export default function SlabSelector({ slabs, form }: Props) {
  const selectedSlabId = form.watch("slab.slabId");
  const formAmount = form.watch("slab.amount");

  const [editingSlabId, setEditingSlabId] = useState<string | null>(null);
  const [tempAmount, setTempAmount] = useState<number | "">("");

  return (
    <div className="space-y-4">
      {slabs.map((slab) => {
        const isSelected = selectedSlabId === slab._id;
        const isEditing = editingSlabId === slab._id;

        const handleSelect = () => {
          form.setValue("slab.slabId", slab._id);
          form.setValue("slab.amount", slab.amount); // ✅ always update
          setEditingSlabId(null); // ✅ reset editing
        };

        return (
          <div
            key={slab._id}
            onClick={handleSelect}
            className={cn(
              "group cursor-pointer rounded-xl border p-4 transition-all",
              "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
              isSelected
                ? "border-sky-600 bg-sky-50 shadow-sm"
                : "border-gray-200 hover:border-sky-300 hover:bg-gray-50"
            )}
          >
            {/* LEFT */}
            <div className="flex items-start gap-3">
              {/* ✅ FIX: radio grouped + no double trigger */}
              <Input
                type="radio"
                name="slab-selection"
                checked={isSelected}
                readOnly
                className="mt-1 h-4 w-4 shrink-0 accent-sky-600"
              />

              <div>
                <div className="text-sm font-semibold text-gray-900 sm:text-base">
                  {slab.slabName}
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  Valid Through {slab.endDate}
                </div>
              </div>
            </div>

            {/* RIGHT */}
            <div className="flex items-end justify-between gap-3 sm:flex-col sm:items-end">
              {!isEditing ? (
                <div className="flex items-center gap-2">
                  <div className="text-base font-semibold text-sky-800">
                    ₹{isSelected ? formAmount ?? slab.amount : slab.amount}
                  </div>

                  <Edit
                    size={16}
                    className="cursor-pointer text-gray-400 transition hover:text-sky-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingSlabId(slab._id);
                      setTempAmount(
                        isSelected && formAmount !== undefined
                          ? formAmount
                          : slab.amount
                      );
                    }}
                  />
                </div>
              ) : (
                <div
                  className="flex items-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Input
                    type="number"
                    min={0}
                    value={tempAmount}
                    className="h-9 w-24 text-sm"
                    onChange={(e) =>
                      setTempAmount(
                        e.target.value === ""
                          ? ""
                          : Number(e.target.value)
                      )
                    }
                  />
                  <Button
                    size="sm"
                    className="h-9"
                    onClick={() => {
                      if (tempAmount === "" || Number(tempAmount) < 0) return;
                      form.setValue("slab.amount", Number(tempAmount));
                      setEditingSlabId(null);
                    }}
                  >
                    Save
                  </Button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}