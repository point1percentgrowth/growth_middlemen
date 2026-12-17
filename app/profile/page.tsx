'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, DASHBOARD_BY_ROLE } from '@/lib/auth-context';

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login?next=/profile');
      return;
    }
    router.replace(
      user.role === 'seeker'
        ? '/dashboard/profile'
        : user.role === 'employer'
          ? '/employer/profile'
          : DASHBOARD_BY_ROLE.admin,
    );
  }, [loading, user, router]);

  return (
    <div className="flex min-h-screen items-center justify-center text-muted-foreground">
      Loading profile…
    </div>
  );
}
