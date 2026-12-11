'use client';

import { useEffect, useState, useCallback } from 'react';
import { getDB } from '@/lib/storage/db';
import { budgetRepository } from '@/lib/repositories/budget-repository';
import { computeBudgetUtilization } from '@/lib/finance/balance-engine';
import type { Budget } from '@/types/domain';

export interface BudgetWithActual extends Budget {
  actualSpending: string;
  remaining: string;
  utilization: number;
  status: 'within' | 'approaching' | 'reached' | 'over';
}

export function useBudgets(workspaceId: string | null) {
  const [budgets, setBudgets] = useState<BudgetWithActual[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!workspaceId) { setBudgets([]); setLoading(false); return; }
    setLoading(true);
    try {
      const list = await budgetRepository.listByWorkspace(workspaceId);
      const db = getDB();
      const allTx = await db.transactions.where('workspaceId').equals(workspaceId).toArray();

      const enriched: BudgetWithActual[] = list.map((b) => {
        let actual = '0';
        const expenses = allTx.filter((t) =>
          t.status === 'posted' &&
          t.type === 'expense' &&
          t.date >= b.startDate &&
          t.date <= b.endDate &&
          (!b.categoryId || t.categoryId === b.categoryId) &&
          (!b.accountId || t.accountId === b.accountId)
        );
        actual = expenses.reduce((acc, t) => acc + Number(t.amount), 0).toFixed();
        const calc = computeBudgetUtilization(b.plannedAmount, actual, b.alertThreshold);
        return { ...b, actualSpending: actual, ...calc };
      });

      setBudgets(enriched);
    } finally { setLoading(false); }
  }, [workspaceId]);

  useEffect(() => { reload(); }, [reload]);
  return { budgets, loading, reload };
}
