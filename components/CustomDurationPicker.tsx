// components/CustomDurationPicker.tsx
"use client"

import { Controller, useFormContext } from "react-hook-form"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select"
import { useEffect } from "react"

interface Props {
  name: string
  label?: string
}

export const CustomDurationPicker = ({ name, label }: Props) => {
  const { control, watch, setValue } = useFormContext()

  const durationValue = watch(name) // e.g., "02 Hr 30 Min"

  // Default value if none exists
  useEffect(() => {
    if (!durationValue) {
      setValue(name, "00 Hr 00 Min")
    }
  }, [durationValue, name, setValue])

  // Parse string like "02 Hr 30 Min"
  const parseDuration = (value: string) => {
    const match = value.match(/(\d+)\s*Hr\s*(\d+)\s*Min/)
    const hr = match?.[1] || "00"
    const min = match?.[2] || "00"
    return { hr, min }
  }

  const handleChange = (type: "hour" | "minute", val: string) => {
    const { hr, min } = parseDuration(durationValue || "00 Hr 00 Min")
    const newValue = `${type === "hour" ? val : hr} Hr ${type === "minute" ? val : min} Min`
    setValue(name, newValue)
  }

  const hours = Array.from({ length: 13 }, (_, i) => String(i).padStart(2, "0"))
  const minutes = ["00", "05", "10","15","20","25","30","35","40", "45", "50", "55"]

  const current = parseDuration(durationValue || "00 Hr 00 Min")

  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <Label className="px-1">{label}</Label>}
      <div className="flex gap-2">
        {/* Hour */}
        <Controller
          name={name}
          control={control}
          render={() => (
            <Select onValueChange={(val) => handleChange("hour", val)} defaultValue={current.hr}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Hr" />
              </SelectTrigger>
              <SelectContent>
                {hours.map((h) => (
                  <SelectItem key={h} value={h}>
                    {h} Hr
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />

        {/* Minute */}
        <Controller
          name={name}
          control={control}
          render={() => (
            <Select onValueChange={(val) => handleChange("minute", val)} defaultValue={current.min}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Min" />
              </SelectTrigger>
              <SelectContent>
                {minutes.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m} Min
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>
    </div>
  )
}
