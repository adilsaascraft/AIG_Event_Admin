// components/loaders/AppLoader.tsx

import { cn } from '@/lib/utils'

interface AppLoaderProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export default function AppLoader({ size = 'md', className }: AppLoaderProps) {
  return (
    <div
      className={cn(
        'animate-spin rounded-full border-[3px] border-primary/20 border-t-primary',
        {
          'h-4 w-4': size === 'sm',
          'h-6 w-6': size === 'md',
          'h-10 w-10': size === 'lg',
        },
        className,
      )}
    />
  )
}
