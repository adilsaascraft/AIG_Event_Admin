'use client'

import CardProfileClient from '@/components/clients/registration/CardProfileClient'

export default function CardProfilePage() {
  return (
    <div className="p-4">
      <CardProfileClient isRegistrationModule={false} />
    </div>
  )
}
