'use client'

import { useEffect, useState } from 'react'

type Props = {
  startDateTime: string
  endDateTime: string
  dynamicStatus: 'Upcoming' | 'Live' | 'Past'
}

type TimeLeft = {
  days: number
  hours: number
  minutes: number
  seconds: number
}

export default function CountdownTimer({
  startDateTime,
  endDateTime,
  dynamicStatus,
}: Props) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null)
  const [status, setStatus] = useState(dynamicStatus)

  function calculateTime(): { time: TimeLeft | null; status: typeof dynamicStatus } {
    const now = Date.now()
    const start = new Date(startDateTime).getTime()
    const end = new Date(endDateTime).getTime()

    // ❗ Safety check
    if (!start || !end) {
      return { time: null, status: 'Past' }
    }

    // 🔥 Dynamic status override (important)
    let currentStatus: typeof dynamicStatus = dynamicStatus

    if (now < start) {
      currentStatus = 'Upcoming'
    } else if (now >= start && now <= end) {
      currentStatus = 'Live'
    } else {
      currentStatus = 'Past'
    }

    let diff = 0

    if (currentStatus === 'Upcoming') {
      diff = start - now
    } else if (currentStatus === 'Live') {
      diff = end - now
    } else {
      return { time: null, status: 'Past' }
    }

    if (diff <= 0) {
      return { time: null, status: 'Past' }
    }

    return {
      status: currentStatus,
      time: {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      },
    }
  }

  useEffect(() => {
    const update = () => {
      const result = calculateTime()
      setTimeLeft(result.time)
      setStatus(result.status)
    }

    update()
    const timer = setInterval(update, 1000)

    return () => clearInterval(timer)
  }, [startDateTime, endDateTime, dynamicStatus])

  // 🔒 Only show for Upcoming
if (status !== 'Upcoming' || !timeLeft) {
  return null;
}

  const Item = ({ value, label }: { value: number; label: string }) => (
    <div
      className="
        flex flex-col items-center justify-center
        px-2 py-1
        rounded-md
        border
        bg-blue-50
        border-blue-200
        min-w-[44px]
      "
    >
      <span className="text-xs font-semibold text-blue-700 leading-tight">
        {String(value).padStart(2, '0')}
      </span>
      <span className="text-[9px] uppercase tracking-tight text-blue-600">
        {label}
      </span>
    </div>
  )

  return (
    <div className="mt-2">
      {/* Label */}
      <div className="text-[10px] font-semibold text-gray-500 mb-1 uppercase">
        {status === 'Upcoming' ? 'Starts In' : 'Ends In'}
      </div>

      {/* Timer */}
      <div className="flex flex-wrap items-center gap-1">
        <Item value={timeLeft.days} label="Days" />
        <Item value={timeLeft.hours} label="Hrs" />
        <Item value={timeLeft.minutes} label="Min" />
        <Item value={timeLeft.seconds} label="Sec" />
      </div>
    </div>
  )
}