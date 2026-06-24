'use client';

import { usePathname } from 'next/navigation';
import { useEventPermissionStore } from '@/stores/useEventPermissionStore';
import { getModuleKeyFromPath } from '@/lib/getModuleKeyFromPath';
import AccessDenied from '@/components/common/AccessDenied';
import { FullScreenLoader} from '../loaders';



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
    return <FullScreenLoader />;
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
