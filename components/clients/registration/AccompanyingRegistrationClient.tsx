"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import AddAccompanyRegistrationForm from "@/components/forms/registration/AddAccompanyRegistrationForm";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DataTable } from "@/components/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { fetcher } from "@/lib/fetcher";
import { ageClass, relationClass, genderClass } from "@/utils/classHelpers";
import EntitySkeleton from "@/components/EntitySkeleton";
import { ExportCsvButton } from "@/components/common/ExportCsvButton";
import { formatExcelDate, getIndianFormattedDate } from "@/lib/formatIndianDate";
import { Input } from "@/components/ui/input";

export default function AccompanyingRegistrationClient({
  eventId,
}: {
  eventId: string
}) {
  
  // viewMode matches ConferenceRegistrationClient
  const [viewMode, setViewMode] = useState<'table' | 'email' | 'form'>('table')

  const SWR_KEY = `${process.env.NEXT_PUBLIC_API_URL}/api/accompanies/event-admin/events/${eventId}/paid`

  const { data, isLoading, mutate } = useSWR(SWR_KEY, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
    shouldRetryOnError: false,
    dedupingInterval: 60000,
    keepPreviousData: true,
  })

  const [loadingId, setLoadingId] = useState<string | null>(null)

  // Email validation state
  const [email, setEmail] = useState('')
  const [emailLoading, setEmailLoading] = useState(false)

  // Validated data
  const [validatedData, setValidatedData] = useState<{
    userId: string
    eventRegistrationId: string
    accompanyAmount: number
  } | null>(() => {
    if (typeof window === 'undefined') return null

    const saved = localStorage.getItem('validatedData')

    return saved ? JSON.parse(saved) : null
  })

  const eventName = data?.event?.name || 'Event'

  // -------------------------
  // Group data (unchanged)
  // -------------------------
  const grouped = useMemo(() => {
    if (!data?.data) return []

    return data.data.map((record: any) => {
      const user = record.user || {}
      const registration = record.registration || {}
      const accompanies = record.paidAccompanies || []

      return {
        _id: record._id,
        userName: user.name || '-',
        regNum: registration.regNum || '-',
        userEmail: user.email || '-',
        userMobile: user.mobile || '-',
        accompanyNames: accompanies.map((a: any) => a.fullName || '-'),
        accompanyRegNums: accompanies.map((a: any) => a.regNum || '-'),
        accompanyEmail: accompanies.map((a: any) => a.email || '-'),
        accompanyMobile: accompanies.map((a: any) => a.mobile || '-'),
        relations: accompanies.map((a: any) => a.relation || '-'),
        genders: accompanies.map((a: any) => a.gender || '-'),
        ages: accompanies.map((a: any) => a.age ?? '-'),
        meals: accompanies.map((a: any) => a.mealPreference || '-'),
        isSuspendedList: accompanies.map((a: any) => !!a.isSuspended),
        subIds: accompanies.map((a: any) => a._id),
      }
    })
  }, [data])

  // -------------------------
  // Suspend / Reactivate (unchanged)
  // -------------------------
  const handleSuspend = async (
    accompanyId: string,
    subId: string,
    currentStatus: boolean,
  ) => {
    try {
      setLoadingId(subId)
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Unauthorized')

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/accompanies/event-admin/${accompanyId}/suspend/${subId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isSuspended: !currentStatus }),
        },
      )

      const result = await res.json()
      if (!res.ok) throw new Error(result.message)

      currentStatus
        ? toast.success('Accompany reactivated', {
            description: getIndianFormattedDate(),
          })
        : toast.warning('Accompany suspended', {
            description: getIndianFormattedDate(),
          })

      await mutate()
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong')
    } finally {
      setLoadingId(null)
    }
  }

  // -------------------------
  // Email validation (FULL PAGE)
  // -------------------------
  const validateEmail = async () => {
    try {
      if (!email) return toast.error('Enter email')

      setEmailLoading(true)

      const token = localStorage.getItem('token')
      if (!token) throw new Error('Unauthorized')

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/event-admin/events/${eventId}/check-email`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ email }),
        },
      )

      const json = await res.json()

      console.log(json)

      if (!res.ok || !json.exists) {
        throw new Error(json.message)
      }

      const validated = {
        userId: json.existing.userId,
        eventRegistrationId: json.existing._id,
        accompanyAmount:
          json.existing?.registrationSlabId?.AccompanyAmount ?? 0,
      }

      // ✅ Set state
      setValidatedData(validated)

      // ✅ Persist for refresh/re-render protection
      localStorage.setItem('validatedData', JSON.stringify(validated))

      toast.success('Email validated')

      setViewMode('form')
    } catch (err: any) {
      toast.error(err.message || 'Email validation failed')
    } finally {
      setEmailLoading(false)
    }
  }

  // -------------------------
  // Columns (UNCHANGED)
  // -------------------------
  const columns: ColumnDef<any>[] = [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
        />
      ),
      enableSorting: false,
    },
    {
      accessorKey: 'userName',
      header: sortableHeader('Attendee Name'),
      cell: ({ row }) => (
        <div>
          <div className="font-semibold">{row.original.userName}</div>
          <div className="text-sm text-gray-500">{row.original.regNum}</div>
        </div>
      ),
    },
    {
      accessorKey: 'userEmail',
      header: sortableHeader('Attendee Contact Details'),
      cell: ({ row }) => (
        <div>
          <div className="text-sm font-medium">{row.original.userEmail}</div>
          <div className="text-sm text-gray-500">{row.original.userMobile}</div>
        </div>
      ),
    },
    {
      accessorKey: 'accompanyNames',
      header: sortableHeader('Accompany Name'),
      cell: ({ row }) => (
        <div className="space-y-3">
          {row.original.accompanyNames.map((n: string, i: number) => (
            <div key={i}>
              <div className="font-medium">{n}</div>
              <div className="text-xs text-gray-500">
                {row.original.accompanyRegNums[i]}
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      accessorKey: 'accompanyEmail',
      header: sortableHeader('Accompany Contact Details'),
      cell: ({ row }) => (
        <div>
          <div className="text-sm font-medium">
            {row.original.accompanyEmail}
          </div>
          <div className="text-sm text-gray-500">
            {row.original.accompanyMobile}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'relations',
      header: sortableHeader('Relation'),
      cell: ({ row }) => (
        <div className="space-y-6">
          {row.original.relations.map((r: string, i: number) => (
            <div key={i} className={relationClass(r)}>
              {r}
            </div>
          ))}
        </div>
      ),
    },
    {
      accessorKey: 'genders',
      header: sortableHeader('Gender'),
      cell: ({ row }) => (
        <div className="space-y-6">
          {row.original.genders.map((g: string, i: number) => (
            <div key={i} className={genderClass(g)}>
              {g}
            </div>
          ))}
        </div>
      ),
    },
    {
      accessorKey: 'ages',
      header: sortableHeader('Age'),
      cell: ({ row }) => (
        <div className="space-y-6">
          {row.original.ages.map((a: any, i: number) => (
            <div key={i} className={ageClass(a)}>
              {a}
            </div>
          ))}
        </div>
      ),
    },
    {
      accessorKey: 'isSuspendedList',
      header: 'Status',
      cell: ({ row }) => (
        <div className="flex flex-col gap-3">
          {row.original.isSuspendedList.map((s: boolean, i: number) => (
            <span
              key={i}
              className={`px-2 py-1 rounded-md text-sm font-semibold ${s ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}
            >
              {s ? 'Suspended' : 'Active'}
            </span>
          ))}
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex flex-col gap-3">
          {row.original.subIds.map((subId: string, i: number) => (
            <Button
              key={subId}
              size="sm"
              className={
                row.original.isSuspendedList[i]
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-red-600 hover:bg-red-700'
              }
              onClick={() =>
                handleSuspend(
                  row.original._id,
                  subId,
                  row.original.isSuspendedList[i],
                )
              }
            >
              {row.original.isSuspendedList[i] ? 'Reactivate' : 'Suspend'}
            </Button>
          ))}
        </div>
      ),
    },
  ]

  // -------------------------
  // Render
  // -------------------------
  if (isLoading && !data) {
    return <EntitySkeleton title="Paid Accompanies Data" />
  }

  return (
    <div className="bg-background text-foreground">
      {/* -------- TABLE VIEW -------- */}
      {viewMode === 'table' && (
        <>
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold">Accompany Registration Data</h1>
            <div className="flex gap-3">
              <ExportCsvButton
                endpoint={`/api/accompanies/event-admin/events/${eventId}/paid`}
                fileName={`${eventName.replace(/\s+/g, '_')}_Accompanies`}
                transform={(res) => {
                  const rows = res.data || []

                  return rows.flatMap((record: any) => {
                    const user = record.user || {}
                    const registration = record.registration || {}

                    return (record.paidAccompanies || []).map((a: any) => ({
                      // ✅ Attendee
                      AttendeeName: user.name || '',
                      AttendeeEmail: user.email || '',
                      AttendeeMobile: user.mobile || '',
                      AttendeeRegNum: registration.regNum || '',

                      // ✅ Registration
                      RegistrationPaid: registration.isPaid ? 'Yes' : 'No',
                      SlabName: registration.registrationSlabId?.slabName || '',
                      SlabAmount: registration.registrationSlabId?.amount || 0,

                      // ✅ Accompany
                      AccompanyName: a.fullName || '',
                      AccompanyRegNum: a.regNum || '',
                      AccompanyEmail: a.email || '',
                      AccompanyMobile: a.mobile || '',
                      Relation: a.relation || '',
                      Gender: a.gender || '',
                      Age: a.age || '',
                      Amount: a.amount || 0,

                      // ✅ Flags
                      SpotRegistration: a.spotRegistration ? 'Yes' : 'No',
                      IsPaid: a.isPaid ? 'Yes' : 'No',
                      RegNumGenerated: a.regNumGenerated ? 'Yes' : 'No',
                      Status: a.isSuspended ? 'Suspended' : 'Active',

                      // ✅ Date
                      ExportedAt: formatExcelDate(new Date().toISOString()),
                    }))
                  })
                }}
              />
              <Button
                className="bg-sky-800 hover:bg-sky-900"
                onClick={() => setViewMode('email')}
              >
                + Add Accompany
              </Button>
            </div>
          </div>

          <DataTable data={grouped} columns={columns} />
        </>
      )}

      {/* -------- EMAIL VIEW -------- */}
      {viewMode === 'email' && (
        <div className="p-6 max-w-2xl mx-auto">
          <div className="bg-sky-50 border-none p-6 flex flex-col items-center space-y-4 rounded-md">
            <h2 className="text-xl font-semibold">
              Add Accompany — Verify Email
            </h2>

            <p className="text-center text-sm md:text-base">
              Enter the user email to check duplicates and prefill data if
              available.
            </p>

            <div className="w-full flex flex-col items-center gap-3">
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter registered email"
                className="max-w-md bg-white"
              />

              <div className="flex gap-2">
                <Button
                  onClick={validateEmail}
                  disabled={emailLoading}
                  className="bg-sky-800 text-white hover:bg-sky-900"
                >
                  {emailLoading ? 'Validating...' : 'Validate'}
                </Button>
              </div>
            </div>

            <div className="mt-4">
              <Button variant="ghost" onClick={() => setViewMode('table')}>
                Back to table
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* -------- FORM VIEW -------- */}
      {viewMode === 'form' && validatedData && (
        <div className="p-4">
          <div className="flex items-center mb-4">
            <Button variant="ghost" onClick={() => setViewMode('table')}>
              Back
            </Button>
            <h2 className="flex-1 text-center text-xl font-semibold">
              Add Accompany
            </h2>
            <div className="w-16" />
          </div>

          <AddAccompanyRegistrationForm
            eventId={eventId}
            userId={validatedData.userId}
            eventRegistrationId={validatedData.eventRegistrationId}
            accompanyAmount={validatedData.accompanyAmount}
            onSuccess={async () => {
              await mutate()
              setViewMode('table')
            }}
          />
        </div>
      )}
    </div>
  )
}

// -------------------------
function sortableHeader(label: string) {
  const HeaderComponent = ({ column }: any) => {
    const sorted = column.getIsSorted();
    return (
      <Button variant="ghost" onClick={() => column.toggleSorting(sorted === "asc")}>
        {label}
        {sorted === "asc" && <ArrowUp className="h-4 w-4 ml-2" />}
        {sorted === "desc" && <ArrowDown className="h-4 w-4 ml-2" />}
        {!sorted && <ArrowUpDown className="h-4 w-4 ml-2" />}
      </Button>
    );
  };
  HeaderComponent.displayName = `SortableHeader(${label})`;
  return HeaderComponent;
}
