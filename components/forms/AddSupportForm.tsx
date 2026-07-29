"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  useForm,
} from "@/lib/imports";
import { Textarea } from "@/components/ui/textarea";
import FileUploader from "@/components/common/FileUploader";

import {
  CreateSupportTicketSchema,
  CreateSupportTicketValues,
} from "@/validations/supportSchema";
import { priority } from "@/lib/constants";

type CreateSupportTicketFormProps = {
  eventId: string;
  onSuccess?: (ticket: any) => void;
};

const CreateSupportTicketForm = ({
  eventId,
  onSuccess,
}: CreateSupportTicketFormProps) => {
  const [loading, setLoading] = useState(false)

  const form = useForm<CreateSupportTicketValues>({
    resolver: zodResolver(CreateSupportTicketSchema),

    defaultValues: {
      eventId,
      moduleId: '',
      subModuleId: '',
      priority: 'Low',
      subject: '',
      description: '',
      attachments: [],
    },
  })

  /* ============================================================
      SUBMIT
  ============================================================ */

  const onSubmit = async (values: CreateSupportTicketValues) => {
    try {
      setLoading(true)

      const token = localStorage.getItem('token')

      if (!token) {
        toast.error('Please login again.')
        return
      }

      const formData = new FormData()

      formData.append('eventId', eventId)
      formData.append('moduleId', values.moduleId)

      if (values.subModuleId?.trim()) {
        formData.append('subModuleId', values.subModuleId.trim())
      }

      formData.append('priority', values.priority)

      formData.append('subject', values.subject)

      formData.append('description', values.description)

      for (const file of values.attachments ?? []) {
        formData.append('attachments', file)
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/support-ticket`,
        {
          method: 'POST',

          headers: {
            Authorization: `Bearer ${token}`,
          },

          body: formData,
        },
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to create support ticket.')
      }

      toast.success(result.message || 'Support ticket created successfully.')

      form.reset({
        eventId,
        moduleId: '',
        subModuleId: '',
        priority: 'Low',
        subject: '',
        description: '',
        attachments: [],
      })

      onSuccess?.(result.data)
    } catch (error: any) {
      toast.error(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex h-full flex-col"
      >
        <div className="flex-1 space-y-6 overflow-y-auto px-1">
          {/* ============================================================
              MODULE
          ============================================================ */}

          <FormField
            control={form.control}
            name="moduleId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Module <span className="text-destructive">*</span>
                </FormLabel>

                <FormControl>
                  <Input
                    placeholder="Enter module"
                    disabled={loading}
                    {...field}
                  />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />

          {/* ============================================================
              SUB MODULE
          ============================================================ */}

          <FormField
            control={form.control}
            name="subModuleId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sub Module</FormLabel>

                <FormControl>
                  <Input
                    placeholder="Enter sub module"
                    disabled={loading}
                    {...field}
                  />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />

          {/* ============================================================
              PRIORITY
          ============================================================ */}

          <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Priority</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger className="w-full p-3">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {priority.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* ============================================================
              SUBJECT
          ============================================================ */}

          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Subject <span className="text-destructive">*</span>
                </FormLabel>

                <FormControl>
                  <Input
                    placeholder="Enter ticket subject"
                    disabled={loading}
                    maxLength={150}
                    {...field}
                  />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />

          {/* ============================================================
              DESCRIPTION
          ============================================================ */}

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Description <span className="text-destructive">*</span>
                </FormLabel>

                <FormControl>
                  <Textarea
                    placeholder="Describe your issue in detail..."
                    className="min-h-36 resize-none"
                    disabled={loading}
                    maxLength={3000}
                    {...field}
                  />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />

          {/* ============================================================
              ATTACHMENTS
          ============================================================ */}

          <FormField
            control={form.control}
            name="attachments"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Attachments</FormLabel>

                <FormControl>
                  <FileUploader
                    value={field.value}
                    onChange={field.onChange}
                    multiple
                    preview
                    maxFiles={10}
                    maxFileSize={5}
                    disabled={loading}
                    accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.zip"
                  />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* ============================================================
            FOOTER
        ============================================================ */}

        <div className="sticky bottom-0 left-0 right-0 mt-6 flex justify-between border-t bg-white px-6 py-4">
          <Button
            type="button"
            variant="outline"
            className="border border-gray-400"
            disabled={loading}
            onClick={() => form.reset()}
          >
            Reset
          </Button>

          <Button
            type="submit"
            disabled={loading}
            className="bg-sky-800 text-white hover:bg-sky-900"
          >
            {loading ? 'Creating...' : 'Create Support Ticket'}
          </Button>
        </div>
      </form>
    </Form>
  )
}

export default CreateSupportTicketForm