"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";

import TicketHeader from "@/components/support-ticket/TicketHeader";
import ConversationList from "@/components/support-ticket/ConversationList";
import TicketInfoCard from "@/components/support-ticket/TicketInfoCard";
import ActivityTimeline from "@/components/support-ticket/ActivityTimeline";
import ReplyComposer from "@/components/support-ticket/ReplyComposer";
import FeedbackDialog from "@/components/support-ticket/FeedbackDialog";
import ReopenDialog from "@/components/support-ticket/ReopenDialog";

import { Button } from "@/components/ui/button";
import EntitySkeleton from "@/components/EntitySkeleton";
import { useAuthStore } from "@/stores/authStore";

type SupportTicket = {
  _id: string

  ticketNumber: string

  subject: string

  moduleId: string

  subModuleId?: string

  priority: 'Low' | 'Medium' | 'High' | 'Critical'

  status:
    | 'Pending'
    | 'Assigned'
    | 'Under Review'
    | 'Resolved'
    | 'Closed'
    | 'Reopened'

  raisedBy?: {
    _id: string
    name?: string
    fullName?: string
    email?: string
    profileImage?: string
  }

  assignedTo?: {
    _id: string
    name?: string
    fullName?: string
    email?: string
  } | null

  resolution?: {
    summary?: string
    resolvedAt?: string
    resolvedBy?: {
      _id: string
      fullName?: string
      name?: string
    }
  }

  feedback?: {
    rating: number
    comment?: string
    submittedAt?: string
  } | null

  messages: any[]

  activities: any[]

  createdAt: string

  updatedAt: string
}

interface TicketConversationClientProps {
  ticketId: string;
}

export default function TicketConversationClient({
  ticketId,
}: TicketConversationClientProps) {
  const [feedbackOpen, setFeedbackOpen] = useState(false)

  const [reopenOpen, setReopenOpen] = useState(false)

  /* ============================================================
      FETCHER
  ============================================================ */

  const fetcher = async (url: string) => {
    const token = localStorage.getItem('token')

    if (!token) {
      throw new Error('Authentication required.')
    }

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message ?? 'Unable to fetch ticket.')
    }

    return result
  }

  /* ============================================================
      GET TICKET
  ============================================================ */

  const { data, error, isLoading, mutate } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/support-ticket/${ticketId}`,
    fetcher,
  )

  const ticket: SupportTicket | null = useMemo(() => {
    return data?.data ?? null
  }, [data])

  /* ============================================================
      CURRENT USER
  ============================================================ */

const { user } = useAuthStore()

const currentUserId = user?.id ?? ''

  /* ============================================================
      ACTIONS
  ============================================================ */

  const openFeedbackDialog = () => {
    setFeedbackOpen(true)
  }

  const openReopenDialog = () => {
    setReopenOpen(true)
  }

  const closeFeedbackDialog = () => {
    setFeedbackOpen(false)
  }

  const closeReopenDialog = () => {
    setReopenOpen(false)
  }

  const handleMutationError = (message: string) => {
    toast.error(message)
  }

  /* ============================================================
      LOADING
  ============================================================ */

  if (isLoading) {
    return <EntitySkeleton title="Support Ticket Conversation" />
  }

  /* ============================================================
      ERROR
  ============================================================ */

  if (error || !ticket) {
    return (
      <div className="flex min-h-[500px] items-center justify-center rounded-xl border bg-background">
        <div className="space-y-4 text-center">
          <h2 className="text-xl font-semibold">Unable to load ticket</h2>

          <p className="text-sm text-muted-foreground">
            {error?.message ?? 'Ticket not found.'}
          </p>

          <Button variant="outline" onClick={() => mutate()}>
            Retry
          </Button>
        </div>
      </div>
    )
  }

  /* ============================================================
      PAGE
  ============================================================ */

  return (
    <>
      <div className="space-y-6">
        {/* ========================================================
            HEADER
        ======================================================== */}

        <TicketHeader ticket={ticket} />

        {/* ========================================================
            CONTENT
        ======================================================== */}

        <div className="grid gap-6 xl:grid-cols-12">
          {/* ====================================================
              LEFT CONTENT
          ==================================================== */}

          <div className="space-y-6 xl:col-span-8">
            {/* ====================================================
                CONVERSATION
            ==================================================== */}

            <ConversationList
              messages={ticket.messages ?? []}
              currentUserId={currentUserId}
            />

            {/* ====================================================
                REPLY
            ==================================================== */}

            {ticket.status !== 'Closed' && (
              <ReplyComposer
                ticketId={ticket._id}
                mutate={mutate}
                disabled={ticket.status === 'Resolved'}
              />
            )}

            {ticket.status === 'Resolved' && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <h3 className="font-semibold text-amber-800">
                  Ticket Resolved
                </h3>

                <p className="mt-2 text-sm text-amber-700">
                  This ticket has been marked as resolved by the Support Team.
                </p>

                <p className="mt-1 text-sm text-amber-700">
                  If your issue still persists, you can reopen the ticket from
                  the right sidebar.
                </p>
              </div>
            )}

            {ticket.status === 'Closed' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-semibold text-slate-800">Ticket Closed</h3>

                <p className="mt-2 text-sm text-slate-600">
                  This support ticket has been closed. No further replies can be
                  added unless the ticket is reopened.
                </p>
              </div>
            )}
          </div>

          {/* ====================================================
              SIDEBAR
          ==================================================== */}

          <div className="space-y-6 xl:col-span-4">
            {/* ====================================================
                TICKET INFORMATION
            ==================================================== */}

            <TicketInfoCard ticket={ticket} />

            {/* ====================================================
                ACTIVITY TIMELINE
            ==================================================== */}

            <ActivityTimeline activities={ticket.activities ?? []} />

            {/* ====================================================
                ACTIONS
            ==================================================== */}

            <div className="rounded-xl border bg-background p-5">
              <h3 className="mb-4 text-lg font-semibold">Ticket Actions</h3>

              <div className="space-y-3">
                {/* --------------------------------------------
                    FEEDBACK
                --------------------------------------------- */}

                {!ticket.feedback &&
                  (
                    ticket.status === 'Closed') && (
                    <Button className="w-full" onClick={openFeedbackDialog}>
                      Submit Feedback
                    </Button>
                  )}

                {/* --------------------------------------------
                    REOPEN
                --------------------------------------------- */}

                {(ticket.status === 'Resolved' ||
                  ticket.status === 'Closed') && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={openReopenDialog}
                  >
                    Reopen Ticket
                  </Button>
                )}

                {/* --------------------------------------------
                    FEEDBACK SUMMARY
                --------------------------------------------- */}

                {ticket.feedback && (
                  <div className="rounded-lg border bg-muted/40 p-4">
                    <p className="text-sm font-semibold">Your Feedback</p>

                    <div className="mt-2 flex items-center gap-1">
                      {Array.from({
                        length: 5,
                      }).map((_, index) => (
                        <span
                          key={index}
                          className={`text-lg ${
                            index < ticket.feedback!.rating
                              ? 'text-yellow-500'
                              : 'text-muted-foreground/30'
                          }`}
                        >
                          ★
                        </span>
                      ))}
                    </div>

                    {ticket.feedback.comment && (
                      <p className="mt-3 text-sm text-muted-foreground">
                        {ticket.feedback.comment}
                      </p>
                    )}
                  </div>
                )}

                {/* --------------------------------------------
                    RESOLUTION
                --------------------------------------------- */}

                {ticket.resolution?.summary && (
                  <div className="rounded-lg border bg-emerald-50 p-4">
                    <p className="font-semibold text-emerald-700">
                      Resolution Summary
                    </p>

                    <p className="mt-2 text-sm text-emerald-700">
                      {ticket.resolution.summary}
                    </p>

                    {ticket.resolution?.resolvedBy && (
                      <p className="mt-3 text-xs text-emerald-600">
                        Resolved by{' '}
                        {ticket.resolution.resolvedBy.fullName ||
                          ticket.resolution.resolvedBy.name}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          DIALOGS
      ============================================================ */}

      <FeedbackDialog
        open={feedbackOpen}
        onOpenChange={closeFeedbackDialog}
        ticketId={ticket._id}
        mutate={mutate}
      />

      <ReopenDialog
        open={reopenOpen}
        onOpenChange={closeReopenDialog}
        ticketId={ticket._id}
        mutate={mutate}
      />
    </>
  )
}