"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import StaticRegistrationForm from "@/components/forms/StaticRegistrationForm";
import DynamicRegistrationForm from "@/components/forms/DynamicRegistrationForm";
import SlabRegistrationForm from "@/components/forms/SlabRegistrationForm";
import {
  EventRegistrationFormSchema,
  EventRegistrationFormValues,
} from '@/validations/registrationSchema'


import { buildDynamicSchema } from "@/validations/dynamicRegistrationSchema";
import { buildSlabSchema } from "@/validations/slabSchema";

import { SlabOption } from "@/types/slab";

import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Props {
  eventId: string
  mode?: 'create' | 'edit'

  registrationId?: string
  registrationType?: string

  defaultValues?: Partial<EventRegistrationFormValues> & {
    _id?: string
    registrationType?: string
  }

  onSuccess?: () => void
  disableEmail?: boolean
}

export default function AddEventRegistrationForm({
  eventId,
  mode = 'create',
  defaultValues,
  registrationId,
  registrationType,
  onSuccess,
  disableEmail = false,
}: Props) {
  /* ========================================================= */
  /* 🔹 DYNAMIC FORM (EVENT ADMIN) */
  /* ========================================================= */

  const [dynamicFields, setDynamicFields] = useState<any[]>([])
  const [dynamicLoading, setDynamicLoading] = useState(false)

  useEffect(() => {
    if (!eventId) return

    const loadDynamicForm = async () => {
      try {
        setDynamicLoading(true)
        const token = localStorage.getItem('token')

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/dynamic-form`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          },
        )

        const json = await res.json()

        if (res.ok && json?.success) {
          setDynamicFields(json.data?.fields || [])
        } else {
          setDynamicFields([])
        }
      } catch (err) {
        console.error('Dynamic form load error:', err)
        setDynamicFields([])
      } finally {
        setDynamicLoading(false)
      }
    }

    loadDynamicForm()
  }, [eventId])

  const DynamicSchema = useMemo(
    () => buildDynamicSchema(dynamicFields),
    [dynamicFields],
  )

  

  /* ========================================================= */
  /* 🔹 SLAB (PART-3) */
  /* ========================================================= */

  const [slabs, setSlabs] = useState<SlabOption[]>([])
  const [slabLoading, setSlabLoading] = useState(false)

  useEffect(() => {
    if (!eventId) return

    const loadSlabs = async () => {
      try {
        setSlabLoading(true)
        const token = localStorage.getItem('token')

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/slabs/active`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          },
        )

        const json = await res.json()

        if (res.ok && json?.success) {
          setSlabs(json.data || [])
        } else {
          setSlabs([])
        }
      } catch (err) {
        console.error('Slab load error:', err)
        setSlabs([])
      } finally {
        setSlabLoading(false)
      }
    }

    loadSlabs()
  }, [eventId])

  const SlabSchema = useMemo(() => buildSlabSchema(slabs), [slabs])

  const isStaticOnly =
    registrationType === 'On-Spot Registration' ||
    registrationType === 'Sponsor Registration'

  /* ========================================================= */
  /* 🔹 MERGED RESOLVER */
  /* ========================================================= */

const resolver = useMemo(() => {
  return isStaticOnly
    ? zodResolver(EventRegistrationFormSchema)
    : zodResolver(
        EventRegistrationFormSchema.merge(DynamicSchema).merge(SlabSchema),
      )
}, [DynamicSchema, SlabSchema, isStaticOnly])

  /* ========================================================= */
  /* 🔹 FORM INIT */
  /* ========================================================= */

  const form = useForm<any>({
    resolver,
    defaultValues: {
      userId: defaultValues?.userId || '',
      prefix: '',
      name: '',
      gender: '',
      cardProfileId: '',
      email: '',
      mobile: '',
      affiliation: '',
      designation: '',
      department: '',
      mciRegistered: 'no',
      mciNumber: '',
      mciState: '',
      address: '',
      country: '',
      state: '',
      city: '',
      pincode: '',

      dynamic: {},

      slab: {
        slabId: '',
        amount: undefined,
        fields: {},
      },

      ...(defaultValues || {}),
    },
  })

  const [submitting, setSubmitting] = useState(false)

  const onError = (errors: any) => {
    console.log('FORM ERRORS', errors)
  }

  /* ========================================================= */
  /* 🔹 PREFILL */
  /* ========================================================= */

  useEffect(() => {
    if (defaultValues) {
      form.reset({
        ...defaultValues,
        // ensure nested structure exists
        dynamic: defaultValues.dynamic || {},
        slab: defaultValues.slab || {
          slabId: '',
          amount: 0,
          fields: {},
        },
      })
    }
  }, [defaultValues, form])

  // Submit Function
  const onSubmit = async (values: any) => {
    
    if (submitting) return
    setSubmitting(true)

    try {
      const token = localStorage.getItem('token')
      const formData = new FormData()

      

      /* ---------- STATIC ---------- */
      Object.entries(values).forEach(([key, value]) => {
        if (['dynamic', 'slab'].includes(key)) return
        if (value !== undefined && value !== null) {
          formData.append(key, value as string)
        }
      })

      /* ---------- DYNAMIC ---------- */

      /* ---------- DYNAMIC + SLAB ---------- */
      if (!isStaticOnly) {
        const dynamicFormAnswers: any[] = []

        Object.entries(values.dynamic || {}).forEach(([id, value]) => {
          if (value instanceof File) {
            formData.append(`file_dyn_${id}`, value)
            dynamicFormAnswers.push({ id, value: null })
          } else if (Array.isArray(value)) {
            dynamicFormAnswers.push({ id, value })
          } else if (typeof value === 'string') {
            dynamicFormAnswers.push({ id, value })
          }
        })

        formData.append(
          'dynamicFormAnswers',
          JSON.stringify(dynamicFormAnswers),
        )

        formData.append('registrationSlabId', values.slab.slabId)

        formData.append('amount', String(values.slab.amount))

        const additionalAnswers: any[] = []

        Object.entries(values.slab.fields || {}).forEach(([id, value]) => {
          if (value instanceof File) {
            formData.append(`file_${id}`, value)
            additionalAnswers.push({
              id: Number(id),
              value: null,
            })
          } else if (Array.isArray(value)) {
            additionalAnswers.push({
              id: Number(id),
              value,
            })
          } else if (typeof value === 'string') {
            additionalAnswers.push({
              id: Number(id),
              value,
            })
          }
        })

        formData.append('additionalAnswers', JSON.stringify(additionalAnswers))
      }

      const url =
        mode === 'edit'
          ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/registrations/${registrationId}`
          : `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/register?registrationSlabId=${values.slab.slabId}`

      const method = mode === 'edit' ? 'PUT' : 'POST'

      
      const res = await fetch(url, {
        method,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      })
      

      /* 🔥 SAFE RESPONSE HANDLING */
      let result: any = null
      const contentType = res.headers.get('content-type')

      if (contentType?.includes('application/json')) {
        result = await res.json()
      } else {
        result = { success: res.ok }
      }
      console.log('PUT RESPONSE', result)

      if (!res.ok || !result?.success) {
        toast.error(result?.message || 'Registration failed')
        return
      }

      toast.success(
        result?.message ||
          (mode === 'edit'
            ? 'Registration updated successfully'
            : 'Registration successful'),
      )
      form.reset()
      onSuccess?.()
    } catch (err) {
      console.error('❌ SUBMIT ERROR:', err)
      toast.error('Server error')
    } finally {
      setSubmitting(false) // 🔥 ALWAYS RUNS NOW
    }
  }

  /* ========================================================= */
  /* 🔹 RENDER */
  /* ========================================================= */

  return (
    <div className="bg-card border rounded-2xl shadow-sm p-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit, onError)} className="space-y-6">
          {/* Static Section */}
          <div className="space-y-4">
            <StaticRegistrationForm
              form={form}
              mode={mode}
              disableEmail={disableEmail}
            />
          </div>

          {/* Dynamic Fields */}
          {!isStaticOnly && !dynamicLoading && dynamicFields.length > 0 && (
            <div className="border rounded-xl p-4 bg-muted/30">
              <DynamicRegistrationForm form={form} fields={dynamicFields} />
            </div>
          )}

          {/* Slabs */}
          {!isStaticOnly && !slabLoading && slabs.length > 0 && (
            <div className="border rounded-xl p-4 bg-muted/30">
              <SlabRegistrationForm slabs={slabs} form={form} />
            </div>
          )}

          {/* Submit */}
          <div className="flex justify-center pt-4">
            <Button
              type="submit"
              disabled={submitting}
              className="bg-sky-800 hover:bg-sky-900 px-6 py-2 rounded-lg"
            >
              {submitting
                ? mode === 'edit'
                  ? 'Updating...'
                  : 'Registering...'
                : mode === 'edit'
                  ? 'Update Registration'
                  : 'Confirm Registration'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
