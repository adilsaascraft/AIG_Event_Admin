'use client'

import Image from 'next/image'
import Link from 'next/link'
import {
  Download,
  FileText,
  Shield,
  UserCircle2,
} from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { getIndianFormattedDate } from '@/lib/formatIndianDate'

type Attachment = {
  _id?: string
  fileName: string
  fileUrl: string
  fileType?: string
  fileSize?: number
}

type TicketMessage = {
  _id: string

  senderType: 'event-admin' | 'support-admin'

  senderId: string

  senderName: string

  message: string

  attachments?: Attachment[]

  isInternal?: boolean

  createdAt: string

}

interface ConversationBubbleProps {
  message: TicketMessage
  currentUserId: string
}

export default function ConversationBubble({
  message,
  currentUserId,
}: ConversationBubbleProps) {
  const isMine = message.senderId === currentUserId

  const isSupport = message.senderType === 'support-admin'

  const isSystem = message.senderType === 'event-admin'

  const senderName =

    message.senderName ||
    (isSupport ? 'Support Admin' : 'Event Admin')

  const initials = senderName
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`flex max-w-[85%] gap-3 ${
          isMine ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        {/* =======================================================
            AVATAR
        ======================================================= */}

        {!isSystem && (
          <Avatar className="h-10 w-10 border">

            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        )}

        {isSystem && (
          <div className="flex h-10 w-10 items-center justify-center rounded-full border bg-muted">
            <Shield className="h-5 w-5" />
          </div>
        )}

        {/* =======================================================
            MESSAGE CARD
        ======================================================= */}

        <div
          className={`space-y-2 ${
            isMine ? 'items-end text-right' : 'items-start text-left'
          }`}
        >
          {/* ===================================================
              HEADER
          =================================================== */}

          <div
            className={`flex flex-wrap items-center gap-2 ${
              isMine ? 'justify-end' : 'justify-start'
            }`}
          >
            <span className="text-sm font-semibold">{senderName}</span>

            {!isSystem && (
              <Badge variant="secondary" className="text-xs">
                {message.senderType === 'support-admin'
                  ? 'Support'
                  : 'Event Admin'}
              </Badge>
            )}

            {message.isInternal && (
              <Badge variant="destructive" className="text-xs">
                Internal
              </Badge>
            )}

            <span className="text-xs text-muted-foreground">
              {getIndianFormattedDate(new Date(message.createdAt))}
            </span>
          </div>

          {/* ===================================================
              BODY
          =================================================== */}

          <div
            className={`rounded-xl border px-4 py-3 shadow-sm ${
              isMine
                ? 'bg-primary text-primary-foreground'
                : isSystem
                  ? 'bg-muted'
                  : 'bg-background'
            }`}
          >
            <p className="whitespace-pre-wrap break-words text-sm leading-7">
              {message.message}
            </p>
          </div>

          {/* ===================================================
              ATTACHMENTS
          =================================================== */}

          {!!message.attachments?.length && (
            <div className="space-y-2">
              {message.attachments.map((attachment, index) => {
                const isImage = attachment.fileType?.startsWith('image/')

                return (
                  <div key={attachment._id ?? index}>
                    {isImage ? (
                      <Link href={attachment.fileUrl} target="_blank">
                        <div className="overflow-hidden rounded-lg border">
                          <Image
                            src={attachment.fileUrl}
                            alt={attachment.fileName}
                            width={220}
                            height={220}
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      </Link>
                    ) : (
                      <Link href={attachment.fileUrl} target="_blank">
                        <div className="flex items-center justify-between gap-4 rounded-lg border p-3 transition hover:bg-muted">
                          <div className="flex items-center gap-3">
                            <div className="rounded-md border p-2">
                              <FileText className="h-5 w-5" />
                            </div>

                            <div>
                              <p className="text-sm font-medium">
                                {attachment.fileName}
                              </p>

                              {attachment.fileSize && (
                                <p className="text-xs text-muted-foreground">
                                  {(attachment.fileSize / 1024 / 1024).toFixed(
                                    2,
                                  )}{' '}
                                  MB
                                </p>
                              )}
                            </div>
                          </div>

                          <Download className="h-5 w-5 text-muted-foreground" />
                        </div>
                      </Link>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
