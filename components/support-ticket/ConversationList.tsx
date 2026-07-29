'use client'

import ConversationBubble from './ConversationBubble'

type TicketMessage = {
  _id: string

  senderType: 'event-admin' | 'support-admin'

  senderId:string

  senderName:string

  message: string

  attachments?: {
    _id?: string
    fileName: string
    fileUrl: string
    fileType?: string
  }[]

  isInternal?: boolean

  createdAt: string
}

interface ConversationListProps {
  messages: TicketMessage[]

  currentUserId: string

  loading?: boolean
}

export default function ConversationList({
  messages,
  currentUserId,
  loading = false,
}: ConversationListProps) {
  if (loading) {
    return (
      <div className="flex h-full min-h-[400px] items-center justify-center rounded-xl border bg-background">
        <p className="text-sm text-muted-foreground">Loading conversation...</p>
      </div>
    )
  }

  if (!messages.length) {
    return (
      <div className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-xl border bg-background p-8 text-center">
        <h3 className="text-lg font-semibold">No conversation yet</h3>

        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Messages between the Event Admin and Support Team will appear here.
          Send the first reply to start the conversation.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border bg-background">
      <div className="max-h-[700px] space-y-6 overflow-y-auto p-6">
        {messages.map((message, index) => {
          const previous = messages[index - 1]

          const showDate =
            !previous ||
            new Date(previous.createdAt).toDateString() !==
              new Date(message.createdAt).toDateString()

          return (
            <div key={message._id}>
              {showDate && (
                <div className="sticky top-0 z-10 mb-6 flex justify-center">
                  <span className="rounded-full border bg-background px-4 py-1 text-xs font-medium text-muted-foreground shadow-sm">
                    {new Date(message.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              )}

              <ConversationBubble
                message={message}
                currentUserId={currentUserId}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
