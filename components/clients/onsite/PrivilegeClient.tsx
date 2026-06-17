'use client'

import React, { useEffect, useMemo, useState } from 'react'

import useSWR from 'swr'

import { fetcher } from '@/lib/fetcher'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { Button } from '@/components/ui/button'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import { Checkbox } from '@/components/ui/checkbox'

import { Badge } from '@/components/ui/badge'

import { Loader2, Save, ShieldCheck } from 'lucide-react'

import { toast } from 'sonner'

type BadgeProfile = {
  _id: string
  CardProfileName: string
}

type ScanType = {
  _id: string
  scanType: string
  scanCode: string
  scanMode: string
}

type Privilege = {
  _id: string

  badgeProfileId: {
    _id: string
    CardProfileName: string
  }

  scanTypeId: {
    _id: string
    scanType: string
  }

  isAllowed: boolean
}

type Props = {
  eventId: string
}

export default function PrivilegeClient({ eventId }: Props) {
  const [saving, setSaving] = useState(false)

  /**
   * MATRIX STATE
   */

  const [matrix, setMatrix] = useState<Record<string, Record<string, boolean>>>(
    {},
  )

  /**
   * BADGE PROFILES
   */

  const { data: badgeProfilesData, isLoading: badgeProfilesLoading } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/card-profiles`,
    fetcher,
  )

  /**
   * SCAN TYPES
   */

  const { data: scanTypesData, isLoading: scanTypesLoading } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/scan-types`,
    fetcher,
  )

  /**
   * PRIVILEGES
   */

  const {
    data: privilegeData,
    isLoading: privilegesLoading,
    mutate,
  } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/privileges`,
    fetcher,
  )

  /**
   * FINAL DATA
   */

  const badgeProfiles = badgeProfilesData?.data || []

  const scanTypes = scanTypesData?.data || []

  const privileges = privilegeData?.data || []

  /**
   * BUILD MATRIX
   */

  useEffect(() => {
    if (!badgeProfiles.length || !scanTypes.length) return

    const initialMatrix: Record<string, Record<string, boolean>> = {}

    /**
     * INIT FALSE
     */

    badgeProfiles.forEach((badge: BadgeProfile) => {
      initialMatrix[badge._id] = {}

      scanTypes.forEach((scan: ScanType) => {
        initialMatrix[badge._id][scan._id] = false
      })
    })

    /**
     * APPLY EXISTING PRIVILEGES
     */

    privileges.forEach((item: Privilege) => {
      const badgeId = item.badgeProfileId?._id

      const scanId = item.scanTypeId?._id

      if (badgeId && scanId) {
        initialMatrix[badgeId][scanId] = item.isAllowed
      }
    })

    setMatrix(initialMatrix)
  }, [badgeProfiles, scanTypes, privileges])

  /**
   * LOADING
   */

  const isLoading =
    badgeProfilesLoading || scanTypesLoading || privilegesLoading

  /**
   * TOGGLE
   */

  const togglePermission = (badgeId: string, scanId: string) => {
    setMatrix((prev) => ({
      ...prev,

      [badgeId]: {
        ...prev[badgeId],

        [scanId]: !prev[badgeId][scanId],
      },
    }))
  }

  /**
   * SAVE
   */

  const handleSave = async () => {
    try {
      setSaving(true)

      const token = localStorage.getItem('token')

      const payload: any[] = []

      /**
       * BUILD PAYLOAD
       */

      Object.keys(matrix).forEach((badgeId) => {
        Object.keys(matrix[badgeId]).forEach((scanId) => {
          payload.push({
            badgeProfileId: badgeId,

            scanTypeId: scanId,

            isAllowed: matrix[badgeId][scanId],
          })
        })
      })

      /**
       * API
       */

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/privileges/bulk`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',

            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            privileges: payload,
          }),
        },
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Failed to save privileges')
      }

      toast.success('Privileges saved successfully')

      mutate()
    } catch (error: any) {
      toast.error(error.message || 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  /**
   * TOTALS
   */

  const totalAllowed = useMemo(() => {
    let total = 0

    Object.values(matrix).forEach((scanMap) => {
      Object.values(scanMap).forEach((allowed) => {
        if (allowed) total++
      })
    })

    return total
  }, [matrix])

  /**
   * LOADER
   */

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-10 w-10 animate-spin text-sky-700" />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* =====================================================
         HEADER
      ===================================================== */}

      <Card className="border-0 shadow-md">
        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <ShieldCheck className="h-7 w-7 text-sky-700" />
              Privileges
            </CardTitle>

            <p className="mt-1 text-sm text-muted-foreground">
              Configure scan access permissions for each badge profile
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Badge className="bg-sky-100 text-sky-800 hover:bg-sky-100">
              {badgeProfiles.length} Badge Profiles
            </Badge>

            <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
              {scanTypes.length} Scan Types
            </Badge>

            <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100">
              {totalAllowed} Permissions
            </Badge>

            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-sky-800 hover:bg-sky-900"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Privileges
                </>
              )}
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* =====================================================
         MATRIX TABLE
      ===================================================== */}

      <Card className="p-0 overflow-hidden border-0 shadow-md">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className="sticky left-0 z-10 min-w-[220px] bg-slate-50 font-bold">
                    Badge Profile
                  </TableHead>

                  {scanTypes.map((scan: ScanType) => (
                    <TableHead
                      key={scan._id}
                      className="min-w-[180px] text-center"
                    >
                      <div className="flex flex-col items-center gap-1">
                        <span className="font-semibold">{scan.scanType}</span>

                        <Badge variant="outline" className="text-xs">
                          {scan.scanCode}
                        </Badge>

                        <span className="text-xs text-muted-foreground">
                          {scan.scanMode}
                        </span>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {badgeProfiles.map((badge: BadgeProfile) => (
                  <TableRow key={badge._id}>
                    {/* BADGE PROFILE */}

                    <TableCell className="sticky left-0 z-10 bg-white font-semibold">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-sky-700" />

                        {badge.CardProfileName}
                      </div>
                    </TableCell>

                    {/* PERMISSIONS */}

                    {scanTypes.map((scan: ScanType) => {
                      const allowed = matrix?.[badge._id]?.[scan._id] || false

                      return (
                        <TableCell key={scan._id} className="text-center">
                          <div className="flex justify-center">
                            <Checkbox
                              checked={allowed}
                              onCheckedChange={() =>
                                togglePermission(badge._id, scan._id)
                              }
                              className="h-5 w-5"
                            />
                          </div>
                        </TableCell>
                      )
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
