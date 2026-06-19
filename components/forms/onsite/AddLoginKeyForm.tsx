'use client'

import React, { useEffect, useState } from 'react'
import { z } from 'zod'
import { FaUserPlus } from 'react-icons/fa'

import InputWithIcon from '@/components/InputWithIcon'
import { LoginFormSchema, LoginFormValues } from '@/validations/onsiteSchema'

import {
zodResolver,
useForm,
Form,
FormControl,
FormField,
FormItem,
FormLabel,
FormMessage,
} from '@/lib/imports'

import {
Button,
Select,
SelectContent,
SelectItem,
SelectTrigger,
SelectValue,
SheetClose,
toast,
status,
} from '@/lib/imports'

import { getIndianFormattedDate } from '@/lib/formatIndianDate'

type AddLoginKeyFormProps = {
eventId: string
defaultValues?: Partial<LoginFormValues & { _id: string }>
onSave: (entry: LoginFormValues & { _id: string }) => void
}

export default function AddLoginKeyForm({
eventId,
defaultValues,
onSave,
}: AddLoginKeyFormProps) {
const [loading, setLoading] = useState(false)

const form = useForm<LoginFormValues>({
resolver: zodResolver(LoginFormSchema),
defaultValues: {
name: '',
status: 'Active',
...defaultValues,
},
})

useEffect(() => {
if (defaultValues) {
form.reset({
name: defaultValues.name ?? '',
status: defaultValues.status ?? 'Active',
})
} else {
form.reset({
name: '',
status: 'Active',
})
}
}, [defaultValues, form])

async function onSubmit(data: z.infer<typeof LoginFormSchema>) {
try {
setLoading(true)


  const token = localStorage.getItem('token')

  if (!token) {
    throw new Error('Unauthorized! Token not found.')
  }

  const isEditMode = Boolean(defaultValues?._id)

  const url = isEditMode
    ? `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/login-generate-token/${defaultValues?._id}`
    : `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/login-generate-token`

  const method = isEditMode ? 'PUT' : 'POST'

  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  })

  const result = await res.json()

  if (!res.ok) {
    throw new Error(
      result.message || 'Failed to save login token'
    )
  }

  toast.success(
    isEditMode
      ? 'Login token updated successfully!'
      : 'Login token created successfully!',
    {
      description: getIndianFormattedDate(),
    }
  )

  onSave(result.data)

  if (!isEditMode) {
    form.reset({
      name: '',
      status: 'Active',
    })
  }
} catch (err: any) {
  toast.error(err.message || 'Something went wrong')
} finally {
  setLoading(false)
}


}

return ( 
<div className="flex flex-col h-screen"> <div className="flex-1 overflow-y-auto custom-scroll">
<Form {...form}> <form
         id="login-key-form"
         onSubmit={form.handleSubmit(onSubmit)}
         className="space-y-4 px-3"
       >
<FormField
control={form.control}
name="name"
render={({ field }) => ( <FormItem> <FormLabel>
User Name / Team Name * </FormLabel>

              <FormControl>
                <InputWithIcon
                  {...field}
                  placeholder="Enter user or team name"
                  icon={<FaUserPlus />}
                />
              </FormControl>

              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel>Status *</FormLabel>

              <Select
                onValueChange={field.onChange}
                value={field.value}
              >
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                </FormControl>

                <SelectContent>
                  {status.map((item) => (
                    <SelectItem
                      key={item.value}
                      value={item.value}
                    >
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  </div>

  <div className="sticky bottom-0 left-0 right-0 border-t px-6 py-4 flex justify-between bg-background">
    <SheetClose asChild>
      <Button
        type="button"
        variant="outline"
        className="border border-gray-400"
        disabled={loading}
      >
        Close
      </Button>
    </SheetClose>

    <Button
      type="submit"
      form="login-key-form"
      disabled={loading}
      className="bg-sky-800 text-white hover:bg-sky-900"
    >
      {loading
        ? defaultValues?._id
          ? 'Updating...'
          : 'Creating...'
        : defaultValues?._id
        ? 'Update'
        : 'Create'}
    </Button>
  </div>
</div>
)
}