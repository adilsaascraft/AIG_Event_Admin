// components/loaders/TableLoader.tsx

import { Skeleton } from '@/components/ui/skeleton'

interface TableLoaderProps {
  rows?: number
  columns?: number
}

export default function TableLoader({
  rows = 8,
  columns = 6,
}: TableLoaderProps) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="grid gap-3"
          style={{
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={colIndex} className="h-10 w-full" />
          ))}
        </div>
      ))}
    </div>
  )
}
