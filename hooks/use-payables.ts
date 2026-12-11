'use client';

import { useEffect, useState, useCallback } from 'react';
import { payableRepository } from '@/lib/repositories/payable-repository';
import type { Payable } from '@/types/domain';

export function usePayables(workspaceId: string | null) {
  const [payables, setPayables] = useState<Payable[]>([]);
  const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    if (!workspaceId) { setPayables([]); setLoading(false); return; }
    setLoading(true);
    try { setPayables(await payableRepository.listByWorkspace(workspaceId)); }
    finally { setLoading(false); }
  }, [workspaceId]);
  useEffect(() => { reload(); }, [reload]);
  return { payables, loading, reload };
}
