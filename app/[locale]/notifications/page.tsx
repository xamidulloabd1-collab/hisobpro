'use client';

import * as React from 'react';
import { Bell, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { getDB } from '@/lib/storage/db';
import type { AppNotification } from '@/types/domain';

export default function NotificationsPage() {
  const { workspace } = useActiveWorkspace();
  const [notifications, setNotifications] = React.useState<AppNotification[]>([]);

  const reload = React.useCallback(async () => {
    if (!workspace) return;
    const list = await getDB().notifications
      .where('workspaceId').equals(workspace.id)
      .reverse()
      .limit(50)
      .toArray();
    setNotifications(list);
  }, [workspace]);

  React.useEffect(() => { reload(); }, [reload]);

  const markAllRead = async () => {
    if (!workspace) return;
    const db = getDB();
    await db.notifications
      .where('workspaceId').equals(workspace.id)
      .modify({ read: true });
    await reload();
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (!workspace) {
    return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Bildirishnomalar</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {unreadCount > 0 ? `${unreadCount} ta o'qilmagan` : "Barchasi o'qilgan"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead}>
            <CheckCircle2 className="h-4 w-4 mr-1" /> Barchasini o'qilgan deb belgilash
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Bell className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-muted-foreground">Bildirishnomalar yo'q</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`flex items-start gap-3 p-4 ${!n.read ? 'bg-primary/5' : ''}`}
                >
                  <div className={`h-2 w-2 rounded-full mt-2 shrink-0 ${!n.read ? 'bg-primary' : 'bg-muted'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{n.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{n.message}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
