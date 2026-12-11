'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { Activity as ActivityIcon, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { getDB } from '@/lib/storage/db';
import { formatDate } from '@/lib/utils';
import type { ActivityRecord } from '@/types/domain';

const ACTION_LABELS: Record<string, string> = {
  created: 'Yaratildi',
  updated: 'Yangilandi',
  deleted: "O'chirildi",
  posted: 'Tasdiqlandi',
  voided: 'Bekor qilindi',
  recorded: 'Qayd etildi',
};

const ENTITY_ICONS: Record<string, string> = {
  account: '💼',
  transaction: '💸',
  transfer: '🔄',
  receivable: '👥',
  payable: '💳',
  settlement: '✅',
  budget: '🎯',
  workspace: '🏢',
};

export default function ActivityPage() {
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const [activities, setActivities] = React.useState<ActivityRecord[]>([]);

  React.useEffect(() => {
    if (!workspace) return;
    getDB()
      .activities
      .where('workspaceId')
      .equals(workspace.id)
      .reverse()
      .limit(100)
      .toArray()
      .then(setActivities);
  }, [workspace]);

  if (!workspace) {
    return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold">Faoliyat tarixi</h1>
        <p className="text-sm text-muted-foreground mt-1">
          So'nggi 100 ta yozuv
        </p>
      </div>

      {activities.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ActivityIcon className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-muted-foreground">Hali faoliyat yo'q</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {activities.map((a, i) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.02 }}
                  className="flex items-start gap-3 p-3 hover:bg-muted/50"
                >
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-lg shrink-0">
                    {ENTITY_ICONS[a.entityType] ?? '📝'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm">{a.summary}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                      <Clock className="h-3 w-3" />
                      {formatDate(a.timestamp.split('T')[0] ?? '')}
                      <Badge variant="outline" className="text-[10px]">
                        {ACTION_LABELS[a.action] ?? a.action}
                      </Badge>
                      <span className="text-muted-foreground/60">{a.entityType}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
