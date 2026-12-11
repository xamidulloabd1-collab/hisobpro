'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { ArrowDownCircle, ArrowUpCircle, Wallet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { useDashboardMetrics } from '@/hooks/use-dashboard-metrics';
import { useAccounts } from '@/hooks/use-accounts';
import { getDB } from '@/lib/storage/db';
import { formatMoney, addMoney } from '@/lib/finance/money';
import type { Transaction } from '@/types/domain';

export default function CashFlowPage() {
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { accounts } = useAccounts(workspace?.id ?? null);
  const { metrics } = useDashboardMetrics(workspace?.id ?? null, 'month');
  const [transactions, setTransactions] = React.useState<Transaction[]>([]);

  React.useEffect(() => {
    if (!workspace) return;
    getDB().transactions.where('workspaceId').equals(workspace.id).toArray().then(setTransactions);
  }, [workspace]);

  const currency = workspace?.baseCurrency ?? 'UZS';

  const monthStart = new Date();
  monthStart.setDate(1);
  const startStr = monthStart.toISOString().slice(0, 10);

  const monthTx = transactions.filter((t) => t.date >= startStr && t.status === 'posted');
  const inflows = monthTx.filter((t) => t.type === 'income' || t.type === 'expense_refund');
  const outflows = monthTx.filter((t) => t.type === 'expense' || t.type === 'income_refund');

  const totalIn = inflows.reduce((acc, t) => addMoney(acc, t.amount), '0');
  const totalOut = outflows.reduce((acc, t) => addMoney(acc, t.amount), '0');

  if (!workspace) return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Cash Flow</h1>
        <p className="text-sm text-muted-foreground mt-1">Oylik pul oqimi</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Kirim</CardTitle>
            <ArrowDownCircle className="h-4 w-4 text-income" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold font-financial text-income">
              {formatMoney(totalIn, currency, locale)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Chiqim</CardTitle>
            <ArrowUpCircle className="h-4 w-4 text-expense" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold font-financial text-expense">
              {formatMoney(totalOut, currency, locale)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Sof oqim</CardTitle>
            <Wallet className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold font-financial">
              {formatMoney(metrics?.cashBasis ?? '0', currency, locale)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Hisoblar bo'yicha qoldiq</CardTitle></CardHeader>
        <CardContent>
          {metrics && metrics.accountBalances.length > 0 ? (
            <div className="space-y-2">
              {metrics.accountBalances.map(({ account, balance }) => (
                <div key={account.id} className="flex items-center justify-between rounded-md border p-3">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full" style={{ background: account.color }} />
                    <span className="text-sm font-medium">{account.name}</span>
                  </div>
                  <span className="font-financial text-sm">{formatMoney(balance, account.currency, locale)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">Hisoblar yo'q</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
