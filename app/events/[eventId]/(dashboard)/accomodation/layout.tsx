import ModuleGuard from '@/components/guards/ModuleGuard';

export default function GaurdLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ModuleGuard>{children}</ModuleGuard>;
}
