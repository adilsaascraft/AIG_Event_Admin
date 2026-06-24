// components/loaders/FullScreenLoader.tsx

import AppLoader from './AppLoader'

interface FullScreenLoaderProps {
  title?: string
}

export default function FullScreenLoader({
  title = 'Please wait...',
}: FullScreenLoaderProps) {
  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background">
      <AppLoader size="lg" />
      <p className="mt-4 text-sm text-muted-foreground">{title}</p>
    </div>
  )
}
