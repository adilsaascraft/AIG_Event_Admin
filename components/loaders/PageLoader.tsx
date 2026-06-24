// components/loaders/PageLoader.tsx

import AppLoader from './AppLoader'

interface PageLoaderProps {
  title?: string
  compact?: boolean
}

export default function PageLoader({
  title = 'Loading...',
  compact = false,
}: PageLoaderProps) {
  if (compact) {
    return (
      <div className="flex justify-center py-10">
        <AppLoader />
      </div>
    )
  }

  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
      <AppLoader size="lg" />
      <p className="text-sm text-muted-foreground">{title}</p>
    </div>
  )
}
