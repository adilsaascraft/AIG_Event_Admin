'use client'
import { useParams } from 'next/navigation'
import React, { useState } from 'react'
import useSWR from 'swr'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  RefreshCcw,
  Upload,
  FileSpreadsheet,
  UserPlus,
  Users,
  
} from 'lucide-react'

import { fetcher } from '@/lib/fetcher'

import AddBadgeProfileForm from '@/components/forms/onsite/AddBadgeProfileForm'

// YOUR EXISTING DATATABLE
import { DataTable } from '@/components/DataTable'

// YOUR EXISTING COLUMNS FILE
import { onsiteBadgeColumns } from '@/components/common/onsiteBadgeColumns'
import { toast } from 'sonner'
import { Button } from '@/lib/imports'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Dialog,
  DialogContent,
  
} from '@/components/ui/dialog'
import EntitySkeleton from '@/components/EntitySkeleton'
import { FaEye } from 'react-icons/fa'
import { ButtonLoader } from '@/components/loaders'
import { formatExcelDate } from '@/lib/formatIndianDate'
import { ExportCsvButton } from '@/components/common/ExportCsvButton'

export default function OnsiteBadgeManagement() {
  const { eventId } = useParams()
  if (!eventId || Array.isArray(eventId)) return null

  const [editingBadge, setEditingBadge] = useState<any>(null)
  /* =====================================================
     TABLE API
  ===================================================== */

  const TABLE_API = `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/onsite/badges`

  const { data, isLoading, error, mutate } = useSWR(TABLE_API, fetcher)

  

  const tableData = data?.data || []

  const enrichedData = tableData.map((item: any) => ({
    ...item,

    onEdit: (badge: any) => {
      setEditingBadge(badge)
      setManualOpen(true)
    },
  }))

  const { data: cardProfilesData, isLoading: cardProfilesLoading } = useSWR(
    `${process.env.NEXT_PUBLIC_API_URL}/api/card-profiles`,
    fetcher,
  )

  /* =====================================================
     STATES
  ===================================================== */

  const [manualOpen, setManualOpen] = useState(false)

  const [registrationLoading, setRegistrationLoading] = useState(false)

  const [accompanyLoading, setAccompanyLoading] = useState(false)

  const [csvLoading, setCsvLoading] = useState(false)

  const [csvDialogOpen, setCsvDialogOpen] = useState(false)

  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const [previewRows, setPreviewRows] = useState<any[]>([])

  const [selectedBadgeProfileId, setSelectedBadgeProfileId] = useState('')

  /* =====================================================
   IMPORT REGISTRATION
===================================================== */

  const handleImportRegistrations = async () => {
    try {
      setRegistrationLoading(true)

      const token = localStorage.getItem('token')

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/onsite/import/registrations/${eventId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({}),
        },
      )

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data?.message || 'Failed to import registrations')
      }

      toast.success(data.message)

      mutate()
    } catch (error: any) {
      toast.error(error?.message || 'Failed to import registrations')
    } finally {
      setRegistrationLoading(false)
    }
  }

  /* =====================================================
   IMPORT ACCOMPANIES
===================================================== */

  const handleImportAccompanies = async () => {
    try {
      setAccompanyLoading(true)

      const token = localStorage.getItem('token')

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/onsite/import/accompanies/${eventId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({}),
        },
      )

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data?.message || 'Failed to import accompanies')
      }

      toast.success(data.message)

      mutate()
    } catch (error: any) {
      toast.error(error?.message || 'Failed to import accompanies')
    } finally {
      setAccompanyLoading(false)
    }
  }

  /* =====================================================
   FILE PREVIEW (CSV + XLSX + XLS)
===================================================== */

  const handlePreviewCSV = async (file: File) => {
    try {
      setSelectedFile(file)

      const extension = file.name.split('.').pop()?.toLowerCase()

      /**
       * CSV PREVIEW
       */

      if (extension === 'csv') {
        const text = await file.text()

        const rows = text
          .split('\n')
          .slice(0, 6)
          .map((row) => row.split(',').map((cell) => cell.trim()))

        setPreviewRows(rows)

        return
      }

      /**
       * XLSX / XLS PREVIEW
       */

      if (extension === 'xlsx' || extension === 'xls') {
        const XLSX = await import('xlsx')

        const buffer = await file.arrayBuffer()

        const workbook = XLSX.read(buffer, {
          type: 'array',
        })

        const firstSheet = workbook.SheetNames[0]

        const worksheet = workbook.Sheets[firstSheet]

        const jsonData = XLSX.utils.sheet_to_json(worksheet, {
          header: 1,
          defval: '',
        })

        const preview = jsonData.slice(0, 6)

        setPreviewRows(preview as any[])

        return
      }

      /**
       * INVALID FILE
       */

      toast.error('Unsupported file format')
    } catch (error) {
      console.error('PREVIEW ERROR:', error)

      toast.error('Failed to preview file')
    }
  }

  /* =====================================================
   CSV IMPORT
===================================================== */

  const handleUploadCSV = async () => {
    try {
      if (!selectedFile) {
        toast.error('Please select a file')
        return
      }

      if (!selectedBadgeProfileId) {
        toast.error('Please select a badge profile')
        return
      }

      setCsvLoading(true)

      const token = localStorage.getItem('token')

      const formData = new FormData()

      formData.append('file', selectedFile)

      formData.append('badgeProfileId', selectedBadgeProfileId)

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/onsite/import/sponsor-excel/${eventId}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      )

      let data = null

      try {
        data = await res.json()
      } catch {
        data = {
          message: 'Invalid server response',
        }
      }

      if (!res.ok) {
        throw new Error(data?.message || 'Failed to upload file')
      }

      toast.success(data.message)

      mutate()

      setCsvDialogOpen(false)

      setSelectedFile(null)

      setPreviewRows([])

      setSelectedBadgeProfileId('')
    } catch (error: any) {
      toast.error(error?.message || 'Failed to upload file')
    } finally {
      setCsvLoading(false)
    }
  }

  /* =====================================================
     CSV SAMPLE
  ===================================================== */

  const requiredHeaders = ['regNum', 'name', 'email', 'mobile']
  const optionalHeaders = [
    'designation',
    'affiliation',
    'department',
    'city',
    'state',
    'country',
  ]

  // Loading & error
  if (isLoading) return <EntitySkeleton title="Conference Registration Data" />
  if (error)
    return (
      <div className="p-4 text-red-600">Failed to load registration data.</div>
    )

  return (
    <div className="space-y-6 p-4">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Title */}
        <div className="min-w-0">
          <h2 className="text-2xl font-bold tracking-tight">
            All Imported Data
            <span className="pl-1 text-md font-semibold text-gray-500">
              ({data?.total})
            </span>
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage registrations, accompanies, sponsor uploads and manual onsite
            entries.
          </p>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-3">
          <ExportCsvButton
            endpoint={`/api/event-admin/events/${eventId}/onsite/badges`}
            fileName="Onsite_Badges_Data"
            transform={(res) => {
              const rows = res.data || []

              return rows.map((r: any) => ({
                RegNo: r.regNum,
                Prefix: r.prefix,
                Name: r.name,
                Gender: r.gender,
                Email: r.email,
                Mobile: r.mobile,

                BadgeProfile: r.badgeProfileName,

                RegistrationType: r.registrationType,
                SourceType: r.sourceType,

                Sponsor: r.sponsorName || '',

                Designation: r.designation || '',
                Affiliation: r.affiliation || '',
                Department: r.department || '',

                Country: r.country || '',
                State: r.state || '',
                City: r.city || '',
                Address: r.address || '',
                Pincode: r.pincode || '',

                MCINumber: r.mciNumber || '',
                MCIState: r.mciState || '',

                Paid: r.isPaid ? 'Yes' : 'No',
                Suspended: r.isSuspended ? 'Yes' : 'No',

                BadgePrinted: r.badgePrinted ? 'Yes' : 'No',
                PrintCount: r.printCount,

                LastPrintedAt: formatExcelDate(r.lastPrintedAt),
                CreatedAt: formatExcelDate(r.createdAt),
                UpdatedAt: formatExcelDate(r.updatedAt),
              }))
            }}
          />

          <Button
            onClick={() => setManualOpen(true)}
            className="h-10 gap-2 bg-sky-800 text-white hover:bg-sky-900"
          >
            <UserPlus className="h-4 w-4" />+ Add Manual
          </Button>
        </div>
      </div>

      {/* =====================================================
          ACTION CARDS
      ===================================================== */}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* =====================================================
            REGISTRATION IMPORT
        ===================================================== */}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5" />
              Registrations
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Import all registration data for badge printing and onsite search.
            </p>

            <Button
              onClick={handleImportRegistrations}
              disabled={registrationLoading}
              className="w-full bg-sky-800 text-white hover:bg-sky-900"
            >
              {registrationLoading ? (
                <>
                  <ButtonLoader />
                  Importing...
                </>
              ) : (
                'Import Registrations'
              )}
            </Button>

            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={handleImportRegistrations}
              disabled={registrationLoading}
            >
              <RefreshCcw className="h-4 w-4" />
              Refresh Registration Data
            </Button>
          </CardContent>
        </Card>

        {/* =====================================================
            ACCOMPANY IMPORT
        ===================================================== */}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5" />
              Accompanies
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Import accompany attendees linked with registrations.
            </p>

            <Button
              onClick={handleImportAccompanies}
              disabled={accompanyLoading}
              className="w-full bg-sky-800 text-white hover:bg-sky-900"
            >
              {accompanyLoading ? (
                <>
                  <ButtonLoader />
                  Importing...
                </>
              ) : (
                'Import Accompanies'
              )}
            </Button>

            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={handleImportAccompanies}
              disabled={accompanyLoading}
            >
              <RefreshCcw className="h-4 w-4" />
              Refresh Accompany Data
            </Button>
          </CardContent>
        </Card>

        {/* =====================================================
            CSV IMPORT
        ===================================================== */}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileSpreadsheet className="h-5 w-5" />
              External / Sponsor
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Upload external or sponsor attendee data using Excel or CSV files.
            </p>
            <Button
              className="w-full gap-2 bg-sky-800 text-white hover:bg-sky-900"
              onClick={() => setCsvDialogOpen(true)}
            >
              <Upload className="h-4 w-4" />
              Import External CSV
            </Button>

            <div className="rounded-lg border bg-muted/40 p-3 text-xs space-y-3">
              <p className="font-medium">Sample Columns:</p>
              {/* Required */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-red-600">Required:</span>

                {requiredHeaders.map((item) => (
                  <span
                    key={item}
                    className="rounded border border-red-200 bg-red-50 px-2 py-1 text-red-600"
                  >
                    {item}
                  </span>
                ))}
              </div>
              {/* Optional */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-muted-foreground">
                  Optional:
                </span>

                {optionalHeaders.map((item) => (
                  <span
                    key={item}
                    className="rounded border bg-background px-2 py-1"
                  >
                    {item}
                  </span>
                ))}
              </div>
              {/* Preview Sample Button */}
              <Button
                type="button"
                variant="outline"
                className="flex items-center gap-2 w-full justify-center"
                onClick={() => window.open('/csv.png', '_blank')}
              >
                <FaEye className="h-4 w-4" />
                Preview Sample
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* =====================================================
          DATATABLE
      ===================================================== */}

      <Card>
        <CardContent className="pt-6">
          <DataTable
            columns={onsiteBadgeColumns}
            data={enrichedData}
            loading={isLoading}
            searchPlaceholder="Search attendee..."
            searchKeys={[
              'name',
              'email',
              'mobile',
              'regNum',
              'city',
              'state',
              'department',
              'affiliation',
              'designation',
              'badgeProfileName',
            ]}
          />
        </CardContent>
      </Card>

      {/* =====================================================
          MANUAL SHEET
      ===================================================== */}

      <Sheet open={manualOpen} onOpenChange={setManualOpen}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto p-0">
          <SheetHeader className="px-6 pt-6">
            <SheetTitle>Add Manual Badge</SheetTitle>

            <SheetDescription>
              Create onsite manual attendee entry.
            </SheetDescription>
          </SheetHeader>

          <AddBadgeProfileForm
            eventId={eventId}
            defaultValues={editingBadge}
            onSave={() => {
              mutate()

              setManualOpen(false)

              setEditingBadge(null)
            }}
          />
        </SheetContent>
      </Sheet>

      {/* =====================================================
          CSV DIALOG
      ===================================================== */}

      <Dialog open={csvDialogOpen} onOpenChange={setCsvDialogOpen}>
        <DialogContent className="flex max-h-[90vh] max-w-5xl flex-col overflow-hidden p-0">
          {/* ======================================================
        BODY
    ====================================================== */}

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="space-y-6">
              {/* ======================================================
          DROPZONE
      ====================================================== */}

              <label
                htmlFor="csv-upload"
                className="
          flex
          min-h-[140px]
          cursor-pointer
          flex-col
          items-center
          justify-center
          rounded-2xl
          border-2
          border-dashed
          bg-muted/30
          p-10
          text-center
          transition-all
          hover:border-primary
          hover:bg-muted/50
        "
              >
                <div className="rounded-full bg-background p-5 shadow-sm border">
                  <Upload className="h-10 w-10 text-primary" />
                </div>

                <h3 className="mt-5 text-xl font-semibold">
                  Upload CSV or Excel File
                </h3>

                <p className="mt-2 max-w-md text-sm text-muted-foreground">
                  Browse for an external or sponsor attendee excel/csv file from
                  your computer.
                </p>

                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <span className="rounded-md border bg-background px-3 py-1 text-xs font-medium">
                    .CSV
                  </span>

                  <span className="rounded-md border bg-background px-3 py-1 text-xs font-medium">
                    .XLSX
                  </span>

                  <span className="rounded-md border bg-background px-3 py-1 text-xs font-medium">
                    .XLS
                  </span>
                </div>

                <input
                  id="csv-upload"
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]

                    if (file) {
                      handlePreviewCSV(file)
                    }
                  }}
                />
              </label>

              {/* ======================================================
          SELECTED FILE
      ====================================================== */}

              {selectedFile && (
                <div className="flex items-center justify-between rounded-xl border bg-muted/30 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <FileSpreadsheet className="h-8 w-8 text-green-600" />

                    <div>
                      <p className="font-medium">{selectedFile.name}</p>

                      <p className="text-xs text-muted-foreground">
                        {(selectedFile.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedFile(null)
                      setPreviewRows([])
                      setSelectedBadgeProfileId('')
                    }}
                  >
                    Remove
                  </Button>
                </div>
              )}

              {/* ======================================================
    Badge Profile Selection
====================================================== */}
              {selectedFile && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Badge Profile *</label>

                  <Select
                    value={selectedBadgeProfileId}
                    onValueChange={setSelectedBadgeProfileId}
                    disabled={cardProfilesLoading}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue
                        placeholder={
                          cardProfilesLoading
                            ? 'Loading badge profiles...'
                            : 'Select Badge Profile'
                        }
                      />
                    </SelectTrigger>

                    <SelectContent>
                      {cardProfilesData?.data?.map((profile: any) => (
                        <SelectItem key={profile._id} value={profile._id}>
                          {profile.CardProfileName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {!selectedBadgeProfileId && (
                    <p className="text-xs text-muted-foreground">
                      Select a badge profile before uploading.
                    </p>
                  )}
                </div>
              )}

              {/* ======================================================
          PREVIEW TABLE
      ====================================================== */}

              {selectedFile && previewRows.length > 0 && (
                <div className="space-y-3">
                  <div>
                    <h3 className="text-lg font-semibold">Preview</h3>

                    <p className="text-sm text-muted-foreground">
                      Showing first few rows before upload.
                    </p>
                  </div>

                  <div className="overflow-auto rounded-xl border">
                    <table className="min-w-full text-sm">
                      <tbody>
                        {previewRows.map((row, rowIndex) => (
                          <tr key={rowIndex} className="border-b">
                            {row.map((cell: any, cellIndex: number) => (
                              <td
                                key={cellIndex}
                                className="whitespace-nowrap px-4 py-3"
                              >
                                <div className="max-w-[240px] truncate">
                                  {cell}
                                </div>
                              </td>
                            ))}

                            {/* Badge Profile Column */}
                            <td className="whitespace-nowrap px-4 py-3">
                              {rowIndex === 0 ? (
                                <div className="font-semibold">
                                  Badge Profile
                                </div>
                              ) : (
                                <div className="font-medium text-sky-700">
                                  {cardProfilesData?.data?.find(
                                    (profile: any) =>
                                      profile._id === selectedBadgeProfileId,
                                  )?.CardProfileName || '-'}
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ======================================================
        FOOTER
    ====================================================== */}

          <div className="sticky bottom-0 flex items-center justify-between border-t bg-background px-6 py-4">
            <Button
              variant="outline"
              onClick={() => {
                setCsvDialogOpen(false)
                setSelectedFile(null)
                setPreviewRows([])
                setSelectedBadgeProfileId('')
              }}
            >
              Cancel
            </Button>

            <Button
              onClick={handleUploadCSV}
              disabled={csvLoading || !selectedFile || !selectedBadgeProfileId}
              className="min-w-[140px] bg-sky-800 text-white hover:bg-sky-900"
            >
              {csvLoading ? (
                <>
                  <ButtonLoader />
                  Uploading...
                </>
              ) : (
                'Upload CSV'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
