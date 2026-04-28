'use client'

import React, { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useFieldArray } from 'react-hook-form'
import { z } from 'zod'
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog'

import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/components/ui/form'
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/lib/imports'
import { Input } from '@/components/ui/input'
import { Edit, Trash2, Plus } from 'lucide-react'
import { toast } from 'sonner'

/* ---------------- SCHEMA ---------------- */

const BanquetRegistrationFormSchema = z.object({
  banquetId: z.string().min(1),
  userId: z.string(),
  eventId: z.string(),
  eventRegistrationId: z.string(),
  banquets: z.array(
    z.object({
      bookFor: z.enum(['SELF', 'ACCOMPANY', 'OTHER']),
      userId: z.string().optional(),
      accompanyParentId: z.string().optional(),
      accompanySubId: z.string().optional(),
      otherName: z.string().optional(),
      amount: z.number().min(0),
    })
  ),
})

type BanquetRegistrationFormValues = z.infer<
  typeof BanquetRegistrationFormSchema
>

type Props = {
  eventId: string
  userId: string
  eventRegistrationId: string
  onSuccess: () => void
}

export default function AddBanquetRegistrationForm({
  eventId,
  userId,
  eventRegistrationId,
  onSuccess,
}: Props) {
  const [loading, setLoading] = useState(false)
  const [banquetList, setBanquetList] = useState<any[]>([])

  const [isEditingAmount, setIsEditingAmount] = useState(false)
  const [editedAmount, setEditedAmount] = useState<number | null>(null)

  const [accompanyDocId, setAccompanyDocId] = useState<string | null>(null)
  const [accompanies, setAccompanies] = useState<
    { _id: string; fullName: string }[]
  >([])
  const [openConfirm, setOpenConfirm] = useState(false)

  /* ---------------- FORM ---------------- */

  const form = useForm<BanquetRegistrationFormValues>({
    resolver: zodResolver(BanquetRegistrationFormSchema),
    defaultValues: {
      banquetId: '',
      userId,
      eventId,
      eventRegistrationId,
      banquets: [],
    },
  })

  const { control, watch, setValue } = form

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'banquets',
  })

  const selectedBanquetId = watch('banquetId')
  const selectedBanquet = banquetList.find((b) => b._id === selectedBanquetId)

  const currentAmount =
    editedAmount ??
    (fields.length ? watch(`banquets.0.amount`) : selectedBanquet?.amount)

  /* ---------------- LOAD BANQUETS ---------------- */

  useEffect(() => {
    async function loadBanquets() {
      try {
        const token = localStorage.getItem('token')
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/banquets/active`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        )
        const json = await res.json()
        if (res.ok) setBanquetList(json.data)
      } catch {
        toast.error('Failed to load banquets')
      }
    }
    loadBanquets()
  }, [eventId])

  /* ---------------- LOAD ACCOMPANIES ---------------- */

  useEffect(() => {
    async function loadAccompanies() {
      try {
        const token = localStorage.getItem('token')
        if (!token) return

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/accompanies/events/${eventId}/${userId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        )

        const json = await res.json()

        if (res.ok && json.data?.length) {
          setAccompanyDocId(json.data[0]._id)
          setAccompanies(json.data[0].paidAccompanies || [])
        }
      } catch {
        toast.error('Failed to load accompanies')
      }
    }

    loadAccompanies()
  }, [eventId, userId])

  /* ---------------- ADD FIRST ROW ---------------- */

  useEffect(() => {
    if (selectedBanquet && fields.length === 0) {
      append({
        bookFor: 'SELF',
        userId,
        amount: selectedBanquet.amount,
      })
      setEditedAmount(selectedBanquet.amount)
    }
  }, [selectedBanquet])

  /* ---------------- SAVE AMOUNT ---------------- */

  const handleSaveAmount = () => {
    if (editedAmount === null) return

    fields.forEach((_, i) => {
      setValue(`banquets.${i}.amount`, editedAmount)
    })

    setIsEditingAmount(false)
  }

  /* ---------------- SUBMIT ---------------- */

  async function onSubmit(values: BanquetRegistrationFormValues) {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/banquet-registrations/${eventId}/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(values),
        }
      )

      const json = await res.json()
      if (!res.ok) throw new Error(json.message)

      toast.success('Banquet registered successfully')
      onSuccess()
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  /* ---------------- RENDER ---------------- */

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* BANQUET + AMOUNT */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          {/* BANQUET SELECT */}
          <FormField
            control={control}
            name="banquetId"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Select Banquet</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full p-3">
                    <SelectValue placeholder="Select banquet" />
                  </SelectTrigger>
                  <SelectContent>
                    {banquetList.map((b) => (
                      <SelectItem key={b._id} value={b._id}>
                        {b.banquetslabName} — ₹{b.amount}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />

          {/* AMOUNT */}
          {selectedBanquet && (
            <div className="w-full">
              {isEditingAmount ? (
                <div className="w-full space-y-2">
                  <FormLabel>Amount</FormLabel>

                  <div className="flex w-full gap-3">
                    <Input
                      type="number"
                      value={editedAmount ?? ''}
                      onChange={(e) => setEditedAmount(Number(e.target.value))}
                      className="w-full"
                    />
                    <Button
                      type="button"
                      onClick={handleSaveAmount}
                      className="bg-sky-800 hover:bg-sky-900"
                    >
                      Save
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex w-full md:w-full items-center justify-between md:justify-end gap-3">
                  <span className="font-semibold text-lg">
                    ₹{currentAmount}
                  </span>
                  <Edit
                    size={16}
                    onClick={() => setIsEditingAmount(true)}
                    className="cursor-pointer text-gray-400 transition hover:text-sky-700"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* ATTENDEES */}
        {fields.map((field, index) => (
          <div key={field.id} className="border rounded-md p-4 space-y-4">
            {fields.length > 1 && (
              <button
                type="button"
                onClick={() => remove(index)}
                className="text-red-500 float-right"
              >
                <Trash2 />
              </button>
            )}

            {/* BOOK FOR */}
            <FormField
              control={control}
              name={`banquets.${index}.bookFor`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Book Banquet For</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full p-3">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SELF">Self</SelectItem>
                      <SelectItem value="ACCOMPANY">Accompany</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            {/* ACCOMPANY */}
            {watch(`banquets.${index}.bookFor`) === 'ACCOMPANY' && (
              <FormItem>
                <FormLabel>Select Accompany</FormLabel>

                <div className="space-y-2">
                  {accompanies.map((a) => {
                    const selected =
                      watch(`banquets.${index}.accompanySubId`) === a._id

                    return (
                      <label
                        key={a._id}
                        className={`flex items-center gap-3 rounded-md border p-3 cursor-pointer transition
              ${
                selected
                  ? 'border-sky-600 bg-sky-50'
                  : 'border-gray-200 hover:border-sky-400'
              }`}
                      >
                        <input
                          type="radio"
                          name={`accompany-${index}`}
                          checked={selected}
                          onChange={() => {
                            setValue(
                              `banquets.${index}.accompanyParentId`,
                              accompanyDocId!
                            )
                            setValue(`banquets.${index}.accompanySubId`, a._id)

                            // clear invalid fields
                            setValue(`banquets.${index}.userId`, undefined)
                            setValue(`banquets.${index}.otherName`, undefined)
                          }}
                          className="h-4 w-4 text-sky-600"
                        />

                        <span className="font-medium">{a.fullName}</span>
                      </label>
                    )
                  })}
                </div>

                <FormMessage />
              </FormItem>
            )}

            {/* OTHER */}
            {watch(`banquets.${index}.bookFor`) === 'OTHER' && (
              <FormField
                control={control}
                name={`banquets.${index}.otherName`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Other Person Name</FormLabel>
                    <Input {...field} placeholder="Enter other person name" />
                  </FormItem>
                )}
              />
            )}

            {/* ADD MORE */}
            {index === fields.length - 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  append({
                    bookFor: 'SELF',
                    userId,
                    amount: currentAmount ?? 0,
                  })
                }
              >
                <Plus className="mr-2" /> Add More
              </Button>
            )}
          </div>
        ))}

        {/* SUBMIT */}
        <div className="flex justify-center">
          <Button
            type="button"
            disabled={loading}
            onClick={() => setOpenConfirm(true)}
            className="bg-sky-800 hover:bg-sky-900 px-8 py-3 text-base md:text-lg"
          >
            {loading ? 'Saving...' : 'Submit'}
          </Button>
        </div>
      </form>

      <AlertDialog open={openConfirm} onOpenChange={setOpenConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Banquet Registration</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to submit this banquet registration?
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={form.handleSubmit(onSubmit)}
              className="bg-sky-800 hover:bg-sky-900"
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Form>
  )
}
