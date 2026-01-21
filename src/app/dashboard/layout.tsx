'use client';

import { useAuth } from '@/components/auth/auth-provider';
import { DashboardSkeleton } from '@/components/dashboard/dashboard-skeleton';
import { PageHeader } from '@/components/shared/page-header';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PageHeader />
      <main className="flex-1">{children}</main>
    </div>
  );
}
