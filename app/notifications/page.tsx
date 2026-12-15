'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/postgres/client';
import { timeAgo } from '@/lib/format';
import type { NotificationRow } from '@/lib/types';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import { createClient } from '@/lib/supabase/client';
import { timeAgo } from '@/lib/format';
import type { NotificationRow } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

export default function NotificationsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login?next=/notifications'); return; }
<<<<<<< HEAD
    const postgres = createClient();
    postgres
=======
    const supabase = createClient();
    supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data }) => {
        setNotifications((data as NotificationRow[]) || []);
        setLoading(false);
      });
  }, [user, authLoading, router]);

  async function markAllRead() {
    if (!user) return;
<<<<<<< HEAD
    const postgres = createClient();
    await postgres
=======
    const supabase = createClient();
    await supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false);
    setNotifications((n) => n.map((x) => ({ ...x, is_read: true })));
  }

  if (authLoading || !user) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  }

  const unread = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="border-b bg-white">
          <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold sm:text-3xl">Notifications</h1>
                <p className="mt-1 text-muted-foreground">{unread > 0 ? `${unread} unread` : 'You are all caught up'}</p>
              </div>
              {unread > 0 && (
                <Button variant="outline" size="sm" onClick={markAllRead}>
                  <CheckCheck className="mr-2 h-4 w-4" /> Mark all read
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" />)}
            </div>
          ) : notifications.length === 0 ? (
            <div className="rounded-xl border border-dashed p-12 text-center">
              <Bell className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 font-medium">No notifications yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Updates about your applications, saved jobs, and account will appear here.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className={`rounded-xl border p-4 transition-colors ${n.is_read ? 'bg-card' : 'border-primary/30 bg-primary/5'}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      {n.link ? (
                        <Link href={n.link} className="font-medium hover:text-primary">{n.title}</Link>
                      ) : (
                        <p className="font-medium">{n.title}</p>
                      )}
                      {n.body && <p className="mt-1 text-sm text-muted-foreground">{n.body}</p>}
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(n.created_at)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
