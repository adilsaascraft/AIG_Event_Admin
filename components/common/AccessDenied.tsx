import { Lock } from 'lucide-react';

export default function AccessDenied() {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center p-6">
      <Lock className="h-14 w-14 text-red-500 mb-4" />
      <h1 className="text-xl font-semibold text-gray-800">
        Access Denied
      </h1>
      <p className="text-sm text-gray-600 mt-2 max-w-md">
        You do not have permission to access this section.
        Please contact the master admin to request access.
      </p>
    </div>
  );
}
