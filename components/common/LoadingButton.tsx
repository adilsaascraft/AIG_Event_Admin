// components/common/LoadingButton.tsx

import { Button } from '@/components/ui/button'
import { ButtonLoader } from '@/components/loaders'

interface LoadingButtonProps extends React.ComponentProps<typeof Button> {
  loading?: boolean
}

export default function LoadingButton({
  loading,
  children,
  disabled,
  ...props
}: LoadingButtonProps) {
  return (
    <Button disabled={loading || disabled} {...props}>
      {loading && <ButtonLoader />}
      {children}
    </Button>
  )
}
