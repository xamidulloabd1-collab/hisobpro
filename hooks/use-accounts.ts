'use client';

import { useEffect, useState, useCallback } from 'react';
import { accountRepository } from '@/lib/repositories/account-repository';
import type { FinancialAccount } from '@/types/domain';

export function useAccounts(workspaceId: string | null) {
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!workspaceId) {
      setAccounts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const list = await accountRepository.listByWorkspace(workspaceId);
      setAccounts(list);
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { accounts, loading, reload };
}
