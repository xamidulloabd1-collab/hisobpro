'use client';

import { useEffect, useState, useCallback } from 'react';
import { transactionRepository } from '@/lib/repositories/transaction-repository';
import type { Transaction } from '@/types/domain';

export function useTransactions(workspaceId: string | null) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!workspaceId) { setTransactions([]); setLoading(false); return; }
    setLoading(true);
    try {
      const list = await transactionRepository.listByWorkspace(workspaceId);
      setTransactions(list);
    } finally { setLoading(false); }
  }, [workspaceId]);

  useEffect(() => { reload(); }, [reload]);
  return { transactions, loading, reload };
}
