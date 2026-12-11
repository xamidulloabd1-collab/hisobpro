'use client';

import { useEffect, useState, useCallback } from 'react';
import { getDB } from '@/lib/storage/db';
import {
  computeAccountBalance,
  computeCashBasisResult,
  computeAccrualResult,
} from '@/lib/finance/balance-engine';
import { addMoney } from '@/lib/finance/money';
import type {
  FinancialAccount, Transaction, InternalTransfer, Settlement,
  Receivable, Payable,
} from '@/types/domain';

export interface DashboardMetrics {
  totalBalance: string;
  totalIncome: string;
  totalExpenses: string;
  cashBasis: string;
  accrualBasis: string;
  outstandingReceivables: string;
  outstandingPayables: string;
  accountBalances: { account: FinancialAccount; balance: string }[];
  currency: string;
}

function getPeriodRange(period: 'month' | 'quarter' | 'year') {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  let from: Date;
  if (period === 'month') from = new Date(year, month, 1);
  else if (period === 'quarter') from = new Date(year, Math.floor(month / 3) * 3, 1);
  else from = new Date(year, 0, 1);
  const to = new Date(year, month + 1, 0, 23, 59, 59);
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
}

export function useDashboardMetrics(
  workspaceId: string | null,
  period: 'month' | 'quarter' | 'year' = 'month'
) {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!workspaceId) { setMetrics(null); setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const db = getDB();
      const [accounts, transactions, transfers, settlements, receivables, payables, ws] =
        await Promise.all([
          db.accounts.where('workspaceId').equals(workspaceId).toArray(),
          db.transactions.where('workspaceId').equals(workspaceId).toArray(),
          db.transfers.where('workspaceId').equals(workspaceId).toArray(),
          db.settlements.where('workspaceId').equals(workspaceId).toArray(),
          db.receivables.where('workspaceId').equals(workspaceId).toArray(),
          db.payables.where('workspaceId').equals(workspaceId).toArray(),
          db.workspaces.get(workspaceId),
        ]);
      const currency = ws?.baseCurrency ?? 'UZS';
      const activeAccounts = accounts.filter((a) => a.active && a.includeInTotals);

      // Total balance = sum of all active accounts' current balances
      let totalBalance = '0';
      const accountBalances = activeAccounts.map((acc) => {
        const bal = computeAccountBalance(acc, transactions, transfers, settlements);
        totalBalance = addMoney(totalBalance, bal);
        return { account: acc, balance: bal };
      });

      // Period results
      const { from, to } = getPeriodRange(period);
      const periodTx = transactions.filter((t) => t.date >= from && t.date <= to && t.status === 'posted');

      let totalIncome = '0';
      let totalExpenses = '0';
      for (const t of periodTx) {
        if (t.type === 'income') totalIncome = addMoney(totalIncome, t.amount);
        if (t.type === 'expense') totalExpenses = addMoney(totalExpenses, t.amount);
      }

      const cashBasis = computeCashBasisResult(
        transactions, settlements, receivables, payables, from, to
      );
      const accrualBasis = computeAccrualResult(transactions, receivables, payables, from, to);

      // Outstanding obligations (all-time)
      const todayStr = new Date().toISOString().slice(0, 10);
      let outRec = '0';
      for (const r of receivables) {
        if (r.status === 'cancelled') continue;
        const settled = settlements
          .filter((s) => s.obligationType === 'receivable' && s.obligationId === r.id)
          .reduce((acc, s) => acc.plus(s.amount), { plus: () => ({}) } as any); // placeholder
      }
      // simpler compute
      const recOutMap = new Map<string, string>();
      for (const s of settlements.filter((x) => x.obligationType === 'receivable')) {
        recOutMap.set(s.obligationId, addMoney(recOutMap.get(s.obligationId) ?? '0', s.amount));
      }
      for (const r of receivables) {
        if (r.status === 'cancelled') continue;
        const settled = recOutMap.get(r.id) ?? '0';
        const rem = subSafe(r.originalAmount, settled);
        outRec = addMoney(outRec, rem);
      }

      const payOutMap = new Map<string, string>();
      for (const s of settlements.filter((x) => x.obligationType === 'payable')) {
        payOutMap.set(s.obligationId, addMoney(payOutMap.get(s.obligationId) ?? '0', s.amount));
      }
      let outPay = '0';
      for (const p of payables) {
        if (p.status === 'cancelled') continue;
        const settled = payOutMap.get(p.id) ?? '0';
        const rem = subSafe(p.originalAmount, settled);
        outPay = addMoney(outPay, rem);
      }

      setMetrics({
        totalBalance,
        totalIncome,
        totalExpenses,
        cashBasis,
        accrualBasis,
        outstandingReceivables: outRec,
        outstandingPayables: outPay,
        accountBalances,
        currency,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Xatolik');
    } finally {
      setLoading(false);
    }
  }, [workspaceId, period]);

  useEffect(() => { reload(); }, [reload]);
  return { metrics, loading, error, reload };
}

function subSafe(a: string, b: string): string {
  try {
    const na = Number(a);
    const nb = Number(b);
    const r = na - nb;
    if (r < 0) return '0';
    return r.toFixed();
  } catch { return '0'; }
}
