'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { Edit, MapPin } from 'lucide-react'
import { toast } from 'sonner'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Button,
} from '@/lib/imports'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'

type Workshop = {
  _id: string
  workshopName: string
  hallName: string
  workshopRegistrationType: 'Free' | 'Paid'
  amount: number
}

type Props = {
  eventId: string
  userId: string
  eventRegistrationId: string
  onSuccess: () => void
}

export default function AddWorkshopRegistrationForm({
  eventId,
  userId,
  onSuccess,
}: Props) {
  const [loading, setLoading] = useState(false)
  const [workshops, setWorkshops] = useState<Workshop[]>([])
  const [registrationType, setRegistrationType] = useState<
    '' | 'Free' | 'Paid'
  >('')

  /** workshopId -> amount */
  const [selectedWorkshops, setSelectedWorkshops] = useState<
    Record<string, number>
  >({})

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editedAmount, setEditedAmount] = useState<number>(0)

  /* ---------------- LOAD WORKSHOPS ---------------- */

  useEffect(() => {
    async function loadWorkshops() {
      try {
        const token = localStorage.getItem('token')
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/active-workshops`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        )
        const json = await res.json()
        if (!res.ok) throw new Error(json.message)
        setWorkshops(json.data)
      } catch {
        toast.error('Failed to load workshops')
      }
    }
    loadWorkshops()
  }, [eventId])

  /* ---------------- RESET ON TYPE CHANGE ---------------- */

  useEffect(() => {
    setSelectedWorkshops({})
    setEditingId(null)
    setEditedAmount(0)
  }, [registrationType])

  /* ---------------- SELECT HANDLER (TS FIX) ---------------- */

  const handleRegistrationTypeChange = (value: string) => {
    setRegistrationType(value as 'Free' | 'Paid')
  }

  /* ---------------- FILTER ---------------- */

  const filteredWorkshops = useMemo(() => {
    if (!registrationType) return []
    return workshops.filter(
      (w) => w.workshopRegistrationType === registrationType
    )
  }, [registrationType, workshops])

  /* ---------------- SELECT ALL ---------------- */

  const allSelected =
    filteredWorkshops.length > 0 &&
    filteredWorkshops.every((w) => selectedWorkshops[w._id] !== undefined)

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedWorkshops({})
      return
    }

    const next: Record<string, number> = {}
    filteredWorkshops.forEach((w) => {
      next[w._id] = registrationType === 'Free' ? 0 : w.amount
    })
    setSelectedWorkshops(next)
  }

  /* ---------------- TOGGLE ONE ---------------- */

  const toggleWorkshop = (w: Workshop) => {
    setSelectedWorkshops((prev) => {
      if (prev[w._id] !== undefined) {
        const copy = { ...prev }
        delete copy[w._id]
        return copy
      }

      return {
        ...prev,
        [w._id]: registrationType === 'Free' ? 0 : w.amount,
      }
    })
  }

  /* ---------------- SAVE AMOUNT (PAID ONLY) ---------------- */

  const saveAmount = (id: string) => {
    setSelectedWorkshops((prev) => ({
      ...prev,
      [id]: editedAmount,
    }))
    setEditingId(null)
  }

  /* ---------------- TOTAL ---------------- */

  const totalAmount =
    registrationType === 'Free'
      ? 0
      : Object.values(selectedWorkshops).reduce((s, v) => s + v, 0)

  /* ---------------- SUBMIT ---------------- */

  async function handleSubmit() {
    const workshopIds = Object.keys(selectedWorkshops)

    if (!registrationType) {
      toast.error('Please select workshop type')
      return
    }

    if (workshopIds.length === 0) {
      toast.error('Please select at least one workshop')
      return
    }

    try {
      setLoading(true)
      const token = localStorage.getItem('token')

      const payload = {
        userId,
        workshopIds,
        totalAmount,
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/workshop-register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      )

      const json = await res.json()
      if (!res.ok) throw new Error(json.message)

      toast.success('Workshop registration successful')
      onSuccess()
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  /* ---------------- UI ---------------- */

  return (
    <div className="space-y-6">
      {/* TYPE */}
      <div>
        <label className="text-sm font-medium">Workshop Type</label>
        <Select
          value={registrationType}
          onValueChange={handleRegistrationTypeChange}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select workshop type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Free">Free Workshop</SelectItem>
            <SelectItem value="Paid">Paid Workshop</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* SELECT ALL */}
      {filteredWorkshops.length > 0 && (
        <div className="flex items-center gap-2">
          <Checkbox checked={allSelected} onCheckedChange={toggleSelectAll} />
          <span className="text-sm font-medium">Select All</span>
        </div>
      )}

      {/* WORKSHOPS */}
      <div className="space-y-3">
        {filteredWorkshops.map((w) => {
          const selected = selectedWorkshops[w._id] !== undefined
          const amount = selectedWorkshops[w._id] ?? 0

          return (
            <div
              key={w._id}
              onClick={() => toggleWorkshop(w)}
              className={`border rounded-lg p-4 cursor-pointer transition
              ${
                selected
                  ? 'border-blue-600 bg-blue-50'
                  : 'hover:border-blue-400'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:justify-between gap-4">
                <div className="flex gap-3">
                  <Checkbox
                    checked={selected}
                    className="pointer-events-none"
                  />
                  <div>
                    <p className="font-semibold">{w.workshopName}</p>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin size={14} />
                      {w.hallName}
                    </div>
                  </div>
                </div>

                {/* PAID ONLY EDIT */}
                {registrationType === 'Paid' && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center gap-2"
                  >
                    {editingId === w._id ? (
                      <>
                        <Input
                          type="number"
                          value={editedAmount}
                          onChange={(e) =>
                            setEditedAmount(Number(e.target.value))
                          }
                          className="w-24"
                        />
                        <Button size="sm" onClick={() => saveAmount(w._id)}>
                          Save
                        </Button>
                      </>
                    ) : (
                      <>
                        <span className="font-medium">₹{amount}</span>
                        <Edit
                          size={16}
                          className="cursor-pointer text-gray-400 hover:text-blue-600"
                          onClick={() => {
                            setEditingId(w._id)
                            setEditedAmount(amount)
                          }}
                        />
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* TOTAL */}
      <div className="flex justify-between border-t pt-4 text-lg font-semibold">
        <span>Total Amount</span>
        <span>₹{totalAmount}</span>
      </div>

      {/* SUBMIT */}
      <div className="flex justify-center">
        <Button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-sky-800 hover:bg-sky-900 px-8 py-3"
        >
          {loading ? 'Saving...' : 'Submit'}
        </Button>
      </div>
    </div>
  )
}
