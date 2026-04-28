"use client";

import useFormStore from "@/stores/formStore";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { inputTypes, fileUploadTypes } from "@/lib/constants";
import { Plus, Trash2, SlidersHorizontal } from "lucide-react";

export default function FieldSettings() {
  const selectedId = useFormStore((s) => s.selectedId);
  const fields = useFormStore((s) => s.fields);
  const updateField = useFormStore((s) => s.updateField);

  const field = fields.find((f) => f.id === selectedId);

  /* --------------------
        EMPTY STATE
  -------------------- */
  if (!field)
    return (
      <div
        className="
        p-6 border rounded-xl bg-gradient-to-br from-white to-slate-50
        shadow-sm flex flex-col items-center justify-center text-center 
        min-h-[300px] animate-fadeIn
      "
      >
        <SlidersHorizontal className="h-10 w-10 text-slate-400 mb-2" />
        <h2 className="text-slate-600 font-medium text-lg mb-1">
          Select a field to edit
        </h2>
        <p className="text-slate-400 text-sm">
          Click on any field inside the canvas to view its settings.
        </p>
      </div>
    );

  const isInputField = field.type === "input";
  const isFileType = field.inputTypes === "file";

  /* --------------------
          OPTIONS
  -------------------- */
  const updateOption = (index: number, value: string) => {
    const updated = [...field.options];
    updated[index] = value;
    updateField(field.id, { options: updated });

    if (!updated.includes(field.defaultValue)) {
      updateField(field.id, { defaultValue: "" });
    }
  };

  const addOption = () => {
    updateField(field.id, {
      options: [...field.options, `Option ${field.options.length + 1}`],
    });
  };

  const removeOption = (index: number) => {
    const updated = [...field.options];
    const removedValue = updated[index];

    updated.splice(index, 1);
    updateField(field.id, { options: updated });

    if (removedValue === field.defaultValue) {
      updateField(field.id, { defaultValue: "" });
    }
  };

  return (
    <div
      className="
      p-5 
      rounded-xl 
      bg-gradient-to-br from-white to-slate-50
      border border-slate-200 
      shadow-md shadow-slate-100
      space-y-5
      animate-fadeIn
    "
    >
      {/* Title */}
      <h3 className="font-semibold text-lg text-slate-800">Field Settings</h3>

      {/* LABEL */}
      <div className="space-y-1">
        <Label className="text-slate-600">Label</Label>
        <Input
          className="transition hover:border-slate-400"
          value={field.label}
          onChange={(e) => updateField(field.id, { label: e.target.value })}
        />
      </div>

      {/* DESCRIPTION */}
      <div className="space-y-1">
        <Label className="text-slate-600">Description</Label>
        <Textarea
          className="transition hover:border-slate-400"
          value={field.description || ""}
          onChange={(e) =>
            updateField(field.id, { description: e.target.value })
          }
        />
      </div>

      {/* REQUIRED */}
      <div className="flex items-center justify-between border-b pb-3">
        <Label className="text-slate-600">Required</Label>
        <Switch
          checked={field.required}
          onCheckedChange={(v) => updateField(field.id, { required: v })}
        />
      </div>

      {/* PLACEHOLDER */}
      {field.type !== "checkbox" && field.type !== "radio" && (
        <div className="space-y-1">
          <Label className="text-slate-600">Placeholder</Label>
          <Input
            className="transition hover:border-slate-400"
            value={field.placeholder || ""}
            onChange={(e) =>
              updateField(field.id, { placeholder: e.target.value })
            }
          />
        </div>
      )}

      {/* INPUT TYPE SELECT */}
      {isInputField && (
        <div className="space-y-1">
          <Label className="text-slate-600">Input Type</Label>

          <Select
            value={field.inputTypes}
            onValueChange={(v) =>
              updateField(field.id, {
                inputTypes: v,
                fileUploadTypes:
                  v === "file" ? field.fileUploadTypes : undefined,
              })
            }
          >
            <SelectTrigger className="w-full p-3 rounded-lg border-slate-300 hover:border-slate-400">
              <SelectValue placeholder="Select input type" />
            </SelectTrigger>

            <SelectContent>
              {inputTypes.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* FILE UPLOAD TYPE (ONLY IF file) */}
      {isInputField && isFileType && (
        <div className="space-y-1">
          <Label className="text-slate-600">Allowed File Type</Label>

          <Select
            value={field.fileUploadTypes || ""}
            onValueChange={(v) =>
              updateField(field.id, { fileUploadTypes: v })
            }
          >
            <SelectTrigger className="w-full p-3 rounded-lg border-slate-300 hover:border-slate-400">
              <SelectValue placeholder="Select file type" />
            </SelectTrigger>

            <SelectContent>
              {fileUploadTypes.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* MAX FILE SIZE */}
      {isInputField && isFileType && (
        <div className="space-y-1">
          <Label className="text-slate-600">Max File Size (MB)</Label>
          <Input
            className="transition hover:border-slate-400"
            type="number"
            placeholder="5"
            value={field.maxFileSize || ""}
            onChange={(e) =>
              updateField(field.id, { maxFileSize: Number(e.target.value) })
            }
          />
        </div>
      )}

      {/* MIN/MAX LENGTH (NOT FILE) */}
      {(field.type === "input" || field.type === "textarea") &&
        !isFileType && (
          <div className="flex gap-3">
            <div className="space-y-1 w-1/2">
              <Label className="text-slate-600">Min Length</Label>
              <Input
                className="transition hover:border-slate-400"
                type="number"
                value={field.minLength || ""}
                onChange={(e) =>
                  updateField(field.id, { minLength: Number(e.target.value) })
                }
              />
            </div>

            <div className="space-y-1 w-1/2">
              <Label className="text-slate-600">Max Length</Label>
              <Input
                className="transition hover:border-slate-400"
                type="number"
                value={field.maxLength || ""}
                onChange={(e) =>
                  updateField(field.id, { maxLength: Number(e.target.value) })
                }
              />
            </div>
          </div>
        )}

      {/* DEFAULT VALUE (NOT FILE) */}
      {(field.type === "input" ||
        field.type === "textarea" ||
        field.type === "select") &&
        !isFileType && (
          <div className="space-y-1">
            <Label className="text-slate-600">Default Value</Label>
            <Input
              className="transition hover:border-slate-400"
              value={field.defaultValue || ""}
              onChange={(e) =>
                updateField(field.id, { defaultValue: e.target.value })
              }
            />
          </div>
        )}

      {/* DEFAULT OPTION SELECT */}
      {(field.type === "radio" || field.type === "select") && (
        <div className="space-y-1">
          <Label className="text-slate-600">Default Selected Option</Label>

          <Select
            value={field.defaultValue || ""}
            onValueChange={(v) =>
              updateField(field.id, { defaultValue: v })
            }
          >
            <SelectTrigger className="w-full p-3 rounded-lg border-slate-300 hover:border-slate-400">
              <SelectValue placeholder="Select option" />
            </SelectTrigger>

            <SelectContent>
              {field.options
                ?.filter((o: string) => o.trim() !== "")
                .map((opt: string, i: number) => (
                  <SelectItem key={i} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* CHECKBOX MIN/MAX */}
      {field.type === "checkbox" && (
        <div className="flex gap-3">
          <div className="space-y-1 w-1/2">
            <Label className="text-slate-600">Min Selected</Label>
            <Input
              className="transition hover:border-slate-400"
              type="number"
              value={field.minSelected || ""}
              onChange={(e) =>
                updateField(field.id, {
                  minSelected: Number(e.target.value),
                })
              }
            />
          </div>

          <div className="space-y-1 w-1/2">
            <Label className="text-slate-600">Max Selected</Label>
            <Input
              className="transition hover:border-slate-400"
              type="number"
              value={field.maxSelected || ""}
              onChange={(e) =>
                updateField(field.id, {
                  maxSelected: Number(e.target.value),
                })
              }
            />
          </div>
        </div>
      )}

      {/* OPTIONS SECTION */}
      {(field.type === "select" ||
        field.type === "radio" ||
        field.type === "checkbox") && (
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label className="text-slate-600">Options</Label>

            <button
              onClick={addOption}
              className="
                flex items-center gap-1 px-2 py-1
                bg-slate-200 hover:bg-slate-300
                rounded-md text-xs transition
              "
            >
              <Plus className="h-3 w-3" /> Add
            </button>
          </div>

          <div className="space-y-2">
            {field.options?.map((opt: string, index: number) => (
              <div
                key={index}
                className="
                  flex items-center gap-2 
                  bg-white p-2 rounded-md border border-slate-200 
                  hover:border-blue-400 transition
                "
              >
                <Input
                  value={opt}
                  placeholder={`Option ${index + 1}`}
                  onChange={(e) => updateOption(index, e.target.value)}
                />

                <button
                  className="text-red-500 hover:text-red-700 transition"
                  onClick={() => removeOption(index)}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
