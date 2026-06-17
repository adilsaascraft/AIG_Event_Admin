import { Button } from '@/components/ui/button'
import { Pencil } from 'lucide-react'
import { ColumnDef } from '@tanstack/react-table'

export const onsiteBadgeColumns: ColumnDef<any>[] = [
  {
    accessorKey: 'regNum',
    header: 'Reg No.',
  },
  {
    accessorKey: 'name',
    header: 'Name',
  },
  {
    accessorKey: 'mobile',
    header: 'Mobile',
  },
  {
    accessorKey: 'email',
    header: 'Email',
  },
  {
    accessorKey: 'badgeProfileName',
    header: 'Badge Profile',
  },
  {
    accessorKey: 'sourceType',
    header: 'Source',
  },
  {
    accessorKey: 'badgePrinted',
    header: 'Printed',
    cell: ({ row }) => (row.original.badgePrinted ? 'Yes' : 'No'),
  },
  {
    id: 'actions',

    header: 'Actions',

    cell: ({ row }) => {
      const badge = row.original

      return (
        <Button
          size="sm"
          variant="outline"
          className="gap-2"
          onClick={() => badge.onEdit?.(badge)}
        >
          <Pencil className="h-4 w-4" />
          Edit
        </Button>
      )
    },
  },
]
