import { getDB } from './db';
import { generateId, nowIso } from '@/lib/utils/ids';
import type { ActivityRecord } from '@/types/domain';

export async function logActivity(
  workspaceId: string,
  entityType: string,
  entityId: string,
  action: string,
  summary: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  const db = getDB();
  const record: ActivityRecord = {
    id: generateId('act'),
    workspaceId,
    entityType,
    entityId,
    action,
    timestamp: nowIso(),
    summary,
    metadata,
  };
  await db.activities.add(record);
}
