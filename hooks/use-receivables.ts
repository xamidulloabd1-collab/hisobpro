'use client';

import { useEffect, useState, useCallback } from 'react';
import { receivableRepository } from '@/lib/repositories/receivable-repository';
import type { Receivable } from '@/types/domain';

export function useReceivables(workspaceId: string | null) {
  const [receivables, setReceivables] = useState<Receivable[]>([]);
  const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    if (!workspaceId) { setReceivables([]); setLoading(false); return; }
    setLoading(true);
    try { setReceivables(await receivableRepository.listByWorkspace(workspaceId)); }
    finally { setLoading(false); }
  }, [workspaceId]);
  useEffect(() => { reload(); }, [reload]);
  return { receivables, loading, reload };
}
