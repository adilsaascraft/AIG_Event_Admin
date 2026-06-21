'use client'

import React, { useEffect, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useFieldArray } from 'react-hook-form'
import {
  AccompanyRegistrationFormSchema,
  AccompanyRegistrationFormValues,
} from '@/validations/registrationSchema'

import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/components/ui/form'
import {
  gender,
  relation,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/lib/imports'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { Pencil, Trash2, Plus, Check } from 'lucide-react'
import { getIndianFormattedDate } from '@/lib/formatIndianDate'

type Props = {
  eventId: string
  userId: string
  eventRegistrationId: string
  accompanyAmount: number
  onSuccess: () => void
}

export default function AddAccompanyRegistrationForm({
  eventId,
  userId,
  eventRegistrationId,
  accompanyAmount,
  onSuccess,
}: Props) {
  const [loading, setLoading] = useState(false)
  

  /** 🔒 guard against React 18 strict-mode double init */
  const initializedRef = useRef(false)

  /** which row is editing amount */
  const [editingAmountIndex, setEditingAmountIndex] = useState<number | null>(
    null
  )

  const [openConfirm, setOpenConfirm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false);
  // -----------------------------
  // FORM
  // -----------------------------
  const form = useForm<AccompanyRegistrationFormValues>({
    resolver: zodResolver(AccompanyRegistrationFormSchema),
    defaultValues: {
      userId,
      eventId,
      eventRegistrationId,
      accompanies: [],
    },
  })

  const { control, watch } = form

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'accompanies',
  })

  // -----------------------------
  // INITIALIZE ACCOMPANIES (FIXED)
  // -----------------------------
  useEffect(() => {
    if (initializedRef.current) return
    initializedRef.current = true

    const stored = localStorage.getItem('accompanies')

    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) {
          replace(parsed)
          return
        }
      } catch {
        // ignore corrupted storage
      }
    }

    replace([
      {
        fullName: '',
        relation: '',
        gender: '',
        age: 0,
        email: '',
        mobile: '',
        amount: accompanyAmount,
      },
    ])
  }, [replace, accompanyAmount])

  // -----------------------------
  // PERSIST TO LOCAL STORAGE
  // -----------------------------
//  const accompanies = watch('accompanies')

//  useEffect(() => {
//    if (accompanies?.length) {
//      localStorage.setItem('accompanies', JSON.stringify(accompanies))
//    }
//  }, [accompanies])

  async function onSubmit(values: AccompanyRegistrationFormValues) {
    try {
      setIsSubmitting(true);

      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/accompanies/${eventId}/add`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(values),
        }
      );

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Failed to add accompany");
      }

      localStorage.removeItem("accompanies");

      toast.success("Accompany added successfully", {
        description: getIndianFormattedDate(),
      });

      // refresh table instantly
      await onSuccess?.();

    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  // -----------------------------
  // RENDER
  // -----------------------------
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {fields.map((field, index) => (
          <div
            key={field.id}
            className="border rounded-md p-4 space-y-4 relative"
          >
            {fields.length > 1 && (
              <button
                type="button"
                className="absolute top-3 right-3 text-red-500"
                onClick={() => remove(index)}
              >
                <Trash2 size={18} />
              </button>
            )}

            {/* BASIC INFO */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={control}
                name={`accompanies.${index}.fullName`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter full name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`accompanies.${index}.relation`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Relation *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select relation" />
                      </SelectTrigger>
                      <SelectContent>
                        {relation.map((r) => (
                          <SelectItem key={r.value} value={r.value}>
                            {r.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/*Email and Mobile */}

              <FormField
                control={control}
                name={`accompanies.${index}.email`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email *</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        {...field}
                        placeholder="Enter email"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`accompanies.${index}.mobile`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mobile *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter mobile number" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`accompanies.${index}.gender`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full p-3">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        {gender.map((g) => (
                          <SelectItem key={g.value} value={g.value}>
                            {g.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`accompanies.${index}.age`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age </FormLabel>
                    <Input
                      type="number"
                      value={field.value || ''}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      placeholder="Enter age"
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* MEAL + AMOUNT */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={control}
                name={`accompanies.${index}.amount`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Accompany Amount *</FormLabel>

                    {editingAmountIndex === index ? (
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          value={field.value ?? ''}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                          min={0}
                        />
                        <Button
                          type="button"
                          size="icon"
                          onClick={() => setEditingAmountIndex(null)}
                          className="bg-sky-800 hover:bg-sky-900"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between border rounded-md px-3 py-2">
                        <span className="font-semibold">{field.value}</span>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          onClick={() => setEditingAmountIndex(index)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </div>
                    )}

                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* ADD MORE */}
            {index === fields.length - 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  append({
                    fullName: '',
                    relation: '',
                    gender: '',
                    age: 0,
                    email: '',
                    mobile: '',
                    amount: accompanyAmount,
                  })
                }
              >
                <Plus className="mr-2 h-4 w-4" /> Add More
              </Button>
            )}
          </div>
        ))}

        <div className="flex justify-center">
          <Button
            className="bg-sky-800 hover:bg-sky-900"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Registering...' : 'Confirm Registration'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
