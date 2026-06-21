'use client'

import * as React from 'react'
import { format, parse, isValid } from 'date-fns'
import { CalendarIcon } from '@radix-ui/react-icons'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'

/* ================= HELPERS ================= */

function formatInput(value: string, mode: 'date' | 'datetime') {
  const digits = value.replace(/\D/g, '')

  if (mode === 'date') {
    let result = ''

    if (digits.length > 0) {
      result += digits.slice(0, 2)
    }

    if (digits.length > 2) {
      result += '/' + digits.slice(2, 4)
    }

    if (digits.length > 4) {
      result += '/' + digits.slice(4, 8)
    }

    return result
  }

  let result = ''

  if (digits.length > 0) {
    result += digits.slice(0, 2)
  }

  if (digits.length > 2) {
    result += '/' + digits.slice(2, 4)
  }

  if (digits.length > 4) {
    result += '/' + digits.slice(4, 8)
  }

  if (digits.length > 8) {
    result += ' ' + digits.slice(8, 10)
  }

  if (digits.length > 10) {
    result += ':' + digits.slice(10, 12)
  }

  return result
}

function toSafeDate(input: unknown): Date | undefined {
  if (!input) return undefined

  if (input instanceof Date && !isNaN(input.getTime())) {
    return input
  }

  const parsed = new Date(input as any)

  return isNaN(parsed.getTime()) ? undefined : parsed
}

/* ================= TYPES ================= */

type Props = {
  disabled: boolean
  value?: Date
  onChange?: (date: Date | undefined) => void
  minuteStep?: number
  placeholder?: string
  className?: string
  mode?: 'date' | 'datetime'
}

/* ================= COMPONENT ================= */

export function DateTimePicker({
  value,
  onChange,
  disabled,
  minuteStep = 5,
  placeholder,
  className,
  mode = 'datetime',
}: Props) {
  const [internalDate, setInternalDate] = React.useState<Date | undefined>()
  const [isOpen, setIsOpen] = React.useState(false)
  const [inputValue, setInputValue] = React.useState('')

  const safeValue = toSafeDate(value)
  const date = safeValue ?? internalDate

  const setDate = React.useCallback(
    (newDate: Date | undefined) => {
      setInternalDate(newDate)
      onChange?.(newDate)
    },
    [onChange],
  )

  /* ================= SYNC INPUT ================= */

  React.useEffect(() => {
    if (!date) {
      setInputValue('')
      return
    }

    setInputValue(
      format(date, mode === 'date' ? 'dd/MM/yyyy' : 'dd/MM/yyyy HH:mm'),
    )
  }, [date, mode])

  /* ================= OPTIONS ================= */

  const hours = React.useMemo(() => Array.from({ length: 24 }, (_, i) => i), [])

  const minutes = React.useMemo(
    () =>
      Array.from(
        { length: Math.ceil(60 / minuteStep) },
        (_, i) => i * minuteStep,
      ),
    [minuteStep],
  )

  /* ================= INPUT ================= */

  const resetInput = React.useCallback(() => {
    if (!date) {
      setInputValue('')
      return
    }

    setInputValue(
      format(date, mode === 'date' ? 'dd/MM/yyyy' : 'dd/MM/yyyy HH:mm'),
    )
  }, [date, mode])

  const handleInputBlur = () => {
    const trimmed = inputValue.trim()

    if (!trimmed) {
      setDate(undefined)
      return
    }

    const formatString = mode === 'date' ? 'dd/MM/yyyy' : 'dd/MM/yyyy HH:mm'

    const parsed = parse(trimmed, formatString, new Date())

    if (!isValid(parsed)) {
      resetInput()
      return
    }

    // Strict validation
    const reformatted = format(parsed, formatString)

    if (reformatted !== trimmed) {
      resetInput()
      return
    }

    setDate(parsed)
  }

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur()
    }
  }

  /* ================= DATE ================= */

  const updateDatePart = (selected: Date) => {
    const newDate = new Date(selected)

    if (mode === 'datetime') {
      const source = date ?? new Date()

      newDate.setHours(source.getHours())
      newDate.setMinutes(source.getMinutes())
      newDate.setSeconds(0)
      newDate.setMilliseconds(0)
    } else {
      newDate.setHours(0, 0, 0, 0)
    }

    setDate(newDate)

    if (mode === 'date') {
      setIsOpen(false)
    }
  }

  const updateTimePart = (type: 'hour' | 'minute', value: number) => {
    const baseDate = date ?? new Date()

    const newDate = new Date(baseDate)

    if (type === 'hour') {
      newDate.setHours(value)
    }

    if (type === 'minute') {
      newDate.setMinutes(value)
    }

    newDate.setSeconds(0)
    newDate.setMilliseconds(0)

    setDate(newDate)

    setIsOpen(false)
  }

  /* ================= SCROLL ================= */

  const handleWheel = (e: React.WheelEvent, type: 'hour' | 'minute') => {
    e.preventDefault()

    if (!date) return

    const delta = e.deltaY > 0 ? 1 : -1
    const newDate = new Date(date)

    if (type === 'hour') {
      let h = newDate.getHours() + delta

      if (h < 0) h = 23
      if (h > 23) h = 0

      newDate.setHours(h)
    }

    if (type === 'minute') {
      let m = newDate.getMinutes() + delta * minuteStep

      if (m < 0) m = 60 - minuteStep
      if (m >= 60) m = 0

      newDate.setMinutes(m)
    }

    setDate(newDate)
  }

  /* ================= UI ================= */

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <div className="relative w-full">
        <Input
          disabled={disabled}
          value={inputValue}
          maxLength={mode === 'date' ? 10 : 16}
          onChange={(e) => {
            const formatted = formatInput(e.target.value, mode)
            setInputValue(formatted)
          }}
          onBlur={handleInputBlur}
          onKeyDown={handleInputKeyDown}
          placeholder={
            placeholder ?? (mode === 'date' ? 'DD/MM/YYYY' : 'DD/MM/YYYY HH:mm')
          }
          className={cn('pr-10', className)}
        />

        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={disabled}
            className="absolute right-1 top-1 h-8 w-8"
          >
            <CalendarIcon className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
      </div>

      <PopoverContent className="w-auto p-0" align="start">
        <div className={mode === 'date' ? '' : 'sm:flex'}>
          <Calendar
            mode="single"
            selected={date}
            onSelect={(d) => d && updateDatePart(d)}
            initialFocus
          />

          {mode === 'datetime' && (
            <div className="flex divide-x sm:h-[300px]">
              <ScrollArea className="w-20">
                <div
                  className="flex flex-col gap-1 p-2"
                  onWheel={(e) => handleWheel(e, 'hour')}
                >
                  {hours.map((hour) => (
                    <Button
                      key={hour}
                      size="icon"
                      variant={date?.getHours() === hour ? 'default' : 'ghost'}
                      onClick={() => updateTimePart('hour', hour)}
                    >
                      {hour.toString().padStart(2, '0')}
                    </Button>
                  ))}
                </div>
              </ScrollArea>

              <ScrollArea className="w-20">
                <div
                  className="flex flex-col gap-1 p-2"
                  onWheel={(e) => handleWheel(e, 'minute')}
                >
                  {minutes.map((minute) => (
                    <Button
                      key={minute}
                      size="icon"
                      variant={
                        date?.getMinutes() === minute ? 'default' : 'ghost'
                      }
                      onClick={() => updateTimePart('minute', minute)}
                    >
                      {minute.toString().padStart(2, '0')}
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
