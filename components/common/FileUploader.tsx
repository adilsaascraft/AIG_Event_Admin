"use client";

import Image from "next/image";
import { Upload, X, FileText } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FileUploaderProps {
  value?: File | File[] | null;
  onChange: (value: File | File[] | null) => void;

  multiple?: boolean;
  disabled?: boolean;

  accept?: string;

  maxFiles?: number;
  maxFileSize?: number; // MB

  preview?: boolean;

  className?: string;
}

type PreviewFile = {
  id: string;
  file: File;
  preview?: string;
};

const DEFAULT_ACCEPT = "image/*";

const FileUploader = ({
  value,
  onChange,

  multiple = false,
  disabled = false,

  accept = DEFAULT_ACCEPT,

  maxFiles = 1,

  maxFileSize = 2,

  preview = true,

  className,
}: FileUploaderProps) => {
  const [dragging, setDragging] = useState(false)

  const [files, setFiles] = useState<PreviewFile[]>([])

  /* ============================================================
      BUILD LOCAL FILE STATE
  ============================================================ */

  useEffect(() => {
    if (!value) {
      setFiles([])
      return
    }

    const selectedFiles = Array.isArray(value) ? value : [value]

    const previews = selectedFiles.map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}`,

      file,

      preview:
        preview && file.type.startsWith('image/')
          ? URL.createObjectURL(file)
          : undefined,
    }))

    setFiles(previews)

    return () => {
      previews.forEach((item) => {
        if (item.preview) {
          URL.revokeObjectURL(item.preview)
        }
      })
    }
  }, [value, preview])

  /* ============================================================
      VALIDATION
  ============================================================ */

  const validateFiles = useCallback(
    (selected: File[]) => {
      const valid: File[] = []

      for (const file of selected) {
        const sizeInMb = file.size / (1024 * 1024)

        if (sizeInMb > maxFileSize) {
          alert(`${file.name} exceeds ${maxFileSize} MB.`)
          continue
        }

        valid.push(file)
      }

      return valid
    },
    [maxFileSize],
  )

  /* ============================================================
      UPDATE RHF
  ============================================================ */

  const updateFiles = useCallback(
    (selected: File[]) => {
      if (!multiple) {
        onChange(selected[0] ?? null)
        return
      }

      onChange(selected)
    },
    [multiple, onChange],
  )

  /* ============================================================
      ADD FILES
  ============================================================ */

  const addFiles = useCallback(
    (selectedFiles: File[]) => {
      const validated = validateFiles(selectedFiles)

      if (!validated.length) return

      let finalFiles: File[]

      if (multiple) {
        const existing = Array.isArray(value) ? value : []

        finalFiles = [...existing, ...validated]

        finalFiles = finalFiles.slice(0, maxFiles)
      } else {
        finalFiles = [validated[0]]
      }

      updateFiles(finalFiles)
    },
    [multiple, value, maxFiles, validateFiles, updateFiles],
  )

  /* ============================================================
      REMOVE FILE
  ============================================================ */

  const removeFile = useCallback(
    (index: number) => {
      if (!multiple) {
        onChange(null)
        return
      }

      const existing = Array.isArray(value) ? [...value] : []

      existing.splice(index, 1)

      onChange(existing)
    },
    [multiple, onChange, value],
  )

  /* ============================================================
      INPUT CHANGE
  ============================================================ */

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || [])

    addFiles(selected)

    e.target.value = ''
  }

  /* ============================================================
      DRAG EVENTS
  ============================================================ */

 const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
   e.preventDefault()
   e.stopPropagation()

   if (!disabled) {
     setDragging(true)
   }
 }

 const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
   e.preventDefault()
   e.stopPropagation()

   setDragging(false)
 }

 const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
   e.preventDefault()
   e.stopPropagation()
 }

 const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
   e.preventDefault()
   e.stopPropagation()

   setDragging(false)

   if (disabled) return

   const droppedFiles = Array.from(e.dataTransfer.files)

   addFiles(droppedFiles)
 }

  /* ============================================================
      HELPERS
  ============================================================ */

  const hasFiles = useMemo(() => files.length > 0, [files])

  return (
    <div className={cn('space-y-4', className)}>
      {/* ============================================================
          DROP ZONE
      ============================================================ */}
      
      <label
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors',
          dragging
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/30',
          disabled && 'cursor-not-allowed opacity-60',
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          type="file"
          className="hidden"
          multiple={multiple}
          accept={accept}
          disabled={disabled}
          onChange={handleInputChange}
        />

        <Upload className="mb-3 h-8 w-8 text-muted-foreground" />

        <p className="text-sm font-medium">Click to upload or drag & drop</p>

        <p className="mt-1 text-center text-xs text-muted-foreground">
          {multiple
            ? `Maximum ${maxFiles} files • ${maxFileSize} MB each`
            : `Maximum ${maxFileSize} MB`}
        </p>
      </label>

      {/* ============================================================
          FILE LIST
      ============================================================ */}

      {hasFiles && (
        <div className="space-y-3">
          {files.map((item, index) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                {preview &&
                item.preview &&
                item.file.type.startsWith('image/') ? (
                  <div className="relative h-14 w-14 overflow-hidden rounded-md border">
                    <Image
                      src={item.preview}
                      alt={item.file.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-md border bg-muted">
                    <FileText className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {item.file.name}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {(item.file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              </div>

              {!disabled && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeFile(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default FileUploader