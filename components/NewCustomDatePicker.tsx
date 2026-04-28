'use client'

import { useFormContext } from 'react-hook-form'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select'
import { useEffect, useMemo } from 'react'

interface Props {
  name: string
  label?: string
}

export const NewCustomDatePicker = ({ name, label }: Props) => {
  const { watch, setValue } = useFormContext()

  const dateValue = watch(name)

  // ------------------------------------------------------
  // IST DATE (SAFE METHOD)
  // ------------------------------------------------------
  const getISTDate = () => {
    const now = new Date()
    const utc = now.getTime() + now.getTimezoneOffset() * 60000
    return new Date(utc + 5.5 * 60 * 60 * 1000)
  }

  const todayIST = getISTDate()
  const tomorrowIST = new Date(todayIST)
  tomorrowIST.setDate(todayIST.getDate() + 1)

  // ------------------------------------------------------
  // FORMAT DATE
  // ------------------------------------------------------
  const format = (d: Date) =>
    `${String(d.getDate()).padStart(2, '0')}/${String(
      d.getMonth() + 1
    ).padStart(2, '0')}/${d.getFullYear()}`

  // ------------------------------------------------------
  // DEFAULT VALUE (RUN ONLY ONCE WHEN EMPTY)
  // ------------------------------------------------------
  useEffect(() => {
    if (!dateValue) {
      const defaultDate = name.toLowerCase().includes('end')
        ? tomorrowIST
        : todayIST

      setValue(name, format(defaultDate), { shouldValidate: true })
    }
  }, [dateValue, name, setValue]) // ✅ FIXED deps

  // ------------------------------------------------------
  // SAFE PARSE
  // ------------------------------------------------------
  const fallbackToday = () => ({
    day: String(todayIST.getDate()).padStart(2, '0'),
    month: String(todayIST.getMonth() + 1).padStart(2, '0'),
    year: String(todayIST.getFullYear()),
  })

  const parseDate = (date: string | undefined) => {
    if (!date || !date.includes('/')) return fallbackToday()

    const parts = date.split('/')
    if (parts.length !== 3) return fallbackToday()

    const [day, month, year] = parts

    return {
      day: day?.padStart(2, '0') || fallbackToday().day,
      month: month?.padStart(2, '0') || fallbackToday().month,
      year: year || fallbackToday().year,
    }
  }

  const current = parseDate(dateValue)

  const getDaysInMonth = (month: number, year: number) =>
    new Date(year, month, 0).getDate()

  // ------------------------------------------------------
  // HANDLE CHANGE
  // ------------------------------------------------------
  const handleChange = (type: 'day' | 'month' | 'year', value: string) => {
    let { day, month, year } = current

    if (type === 'day') day = value
    if (type === 'month') month = value
    if (type === 'year') year = value

    const maxDays = getDaysInMonth(Number(month), Number(year))

    // Adjust invalid day (e.g. Feb 30 → Feb 28)
    if (Number(day) > maxDays) {
      day = String(maxDays).padStart(2, '0')
    }

    setValue(name, `${day}/${month}/${year}`, { shouldValidate: true })
  }

  // ------------------------------------------------------
  // OPTIONS
  // ------------------------------------------------------
  const months = [
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' },
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' },
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ]

  const START_YEAR = 2010
  const END_YEAR = 2050

  const years = Array.from(
    { length: END_YEAR - START_YEAR + 1 },
    (_, i) => String(START_YEAR + i)
  )

  const days = useMemo(() => {
    const max = getDaysInMonth(Number(current.month), Number(current.year))
    return Array.from({ length: max }, (_, i) =>
      String(i + 1).padStart(2, '0')
    )
  }, [current.month, current.year])

  // ------------------------------------------------------
  // RENDER
  // ------------------------------------------------------
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <Label className="px-1">{label}</Label>}

      <div className="flex gap-2">
        {/* Month */}
        <Select
          value={current.month}
          onValueChange={(val) => handleChange('month', val)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Month" />
          </SelectTrigger>
          <SelectContent>
            {months.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Day */}
        <Select
          value={current.day}
          onValueChange={(val) => handleChange('day', val)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="DD" />
          </SelectTrigger>
          <SelectContent>
            {days.map((d) => (
              <SelectItem key={d} value={d}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Year */}
        <Select
          value={current.year}
          onValueChange={(val) => handleChange('year', val)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="YYYY" />
          </SelectTrigger>
          <SelectContent>
            {years.map((y) => (
              <SelectItem key={y} value={y}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}