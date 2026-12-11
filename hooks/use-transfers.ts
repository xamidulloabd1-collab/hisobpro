'use client';

import { useEffect, useState, useCallback } from 'react';
import { transferRepository } from '@/lib/repositories/transfer-repository';
import type { InternalTransfer } from '@/types/domain';

export function useTransfers(workspaceId: string | null) {
  const [transfers, setTransfers] = useState<InternalTransfer[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!workspaceId) { setTransfers([]); setLoading(false); return; }
    setLoading(true);
    try {
      const list = await transferRepository.listByWorkspace(workspaceId);
      setTransfers(list);
    } finally { setLoading(false); }
  }, [workspaceId]);

  useEffect(() => { reload(); }, [reload]);
  return { transfers, loading, reload };
}
