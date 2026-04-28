'use client';

import { usePathname } from 'next/navigation';
import { useEventPermissionStore } from '@/stores/useEventPermissionStore';
import { getModuleKeyFromPath } from '@/lib/getModuleKeyFromPath';
import AccessDenied from '@/components/common/AccessDenied';

function PermissionLoader() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
    </div>
  );
}

export default function ModuleGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const moduleKey = getModuleKeyFromPath(pathname);

  const { modules, isLoaded } = useEventPermissionStore();

  // ⏳ WAIT until permissions are loaded
  if (!isLoaded) {
    return <PermissionLoader />;
  }

  // ❌ Invalid route
  if (!moduleKey) {
    return <AccessDenied />;
  }

  // 🔒 Permission check
  if (modules[moduleKey] !== true) {
    return <AccessDenied />;
  }

  return <>{children}</>;
}
