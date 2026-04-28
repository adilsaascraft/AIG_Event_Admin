"use client";

import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon } from "@radix-ui/react-icons";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

/* ================= TYPES ================= */

type Props = {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  minuteStep?: number;
  closeOnSelect?: boolean;
  placeholder?: string;
  className?: string;
};

/* ================= HELPERS ================= */

// 🔥 ensures always valid Date
function toSafeDate(input: unknown): Date | undefined {
  if (!input) return undefined;
  if (input instanceof Date && !isNaN(input.getTime())) return input;

  const parsed = new Date(input as any);
  return isNaN(parsed.getTime()) ? undefined : parsed;
}

/* ================= COMPONENT ================= */

export function DateTimePicker({
  value,
  onChange,
  minuteStep = 5,
  closeOnSelect = false,
  placeholder = "MM/DD/YYYY HH:mm",
  className,
}: Props) {
  const [internalDate, setInternalDate] = React.useState<Date | undefined>();
  const [isOpen, setIsOpen] = React.useState(false);

  // ✅ ALWAYS SAFE DATE
  const safeValue = toSafeDate(value);
  const safeInternal = toSafeDate(internalDate);

  const date = safeValue ?? safeInternal;

  const setDate = (newDate: Date | undefined) => {
    if (!value) setInternalDate(newDate);
    onChange?.(newDate);
  };

  const hours = React.useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);

  const minutes = React.useMemo(
    () =>
      Array.from(
        { length: Math.ceil(60 / minuteStep) },
        (_, i) => i * minuteStep
      ),
    [minuteStep]
  );

  const applyTime = (base: Date) => {
    const now = new Date();
    base.setHours(date?.getHours() ?? now.getHours());
    base.setMinutes(date?.getMinutes() ?? now.getMinutes());
    return base;
  };

  const handleDateSelect = (selected: Date | undefined) => {
    if (!selected) return;

    const newDate = applyTime(new Date(selected));
    setDate(newDate);

    if (closeOnSelect && date) {
      setIsOpen(false);
    }
  };

  const handleTimeChange = (type: "hour" | "minute", value: number) => {
    const base = date ?? new Date();

    const newDate = new Date(base);

    if (type === "hour") newDate.setHours(value);
    if (type === "minute") newDate.setMinutes(value);

    setDate(newDate);

    if (closeOnSelect) setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !date && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? format(date, "MM/dd/yyyy HH:mm") : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-auto p-0">
        <div className="sm:flex">
          {/* Calendar */}
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleDateSelect}
            initialFocus
          />

          {/* Time */}
          <div className="flex flex-col sm:flex-row sm:h-[300px] divide-y sm:divide-y-0 sm:divide-x">
            
            {/* HOURS */}
            <ScrollArea className="w-64 sm:w-auto">
              <div className="p-2">
                <div className="text-xs text-muted-foreground mb-2 px-1">
                  Hours
                </div>

                <div className="flex sm:flex-col gap-1">
                  {[...hours].reverse().map((hour) => {
                    const isActive =
                      date && date.getHours() === hour;

                    return (
                      <Button
                        key={hour}
                        size="icon"
                        variant={isActive ? "default" : "ghost"}
                        className="sm:w-full shrink-0 aspect-square"
                        onClick={() => handleTimeChange("hour", hour)}
                      >
                        {hour.toString().padStart(2, "0")}
                      </Button>
                    );
                  })}
                </div>
              </div>

              <ScrollBar orientation="horizontal" className="sm:hidden" />
            </ScrollArea>

            {/* MINUTES */}
            <ScrollArea className="w-64 sm:w-auto">
              <div className="p-2">
                <div className="text-xs text-muted-foreground mb-2 px-1">
                  Minutes
                </div>

                <div className="flex sm:flex-col gap-1">
                  {minutes.map((minute) => {
                    const isActive =
                      date && date.getMinutes() === minute;

                    return (
                      <Button
                        key={minute}
                        size="icon"
                        variant={isActive ? "default" : "ghost"}
                        className="sm:w-full shrink-0 aspect-square"
                        onClick={() => handleTimeChange("minute", minute)}
                      >
                        {minute.toString().padStart(2, "0")}
                      </Button>
                    );
                  })}
                </div>
              </div>

              <ScrollBar orientation="horizontal" className="sm:hidden" />
            </ScrollArea>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}