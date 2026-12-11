'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { useDashboardMetrics } from '@/hooks/use-dashboard-metrics';
import { getDB } from '@/lib/storage/db';
import { formatMoney, addMoney, subMoney } from '@/lib/finance/money';
import type { Transaction } from '@/types/domain';

export default function ProfitLossPage() {
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { metrics } = useDashboardMetrics(workspace?.id ?? null, 'month');
  const [transactions, setTransactions] = React.useState<Transaction[]>([]);

  React.useEffect(() => {
    if (!workspace) return;
    getDB().transactions.where('workspaceId').equals(workspace.id).toArray().then(setTransactions);
  }, [workspace]);

  const currency = workspace?.baseCurrency ?? 'UZS';
  const monthStart = new Date(); monthStart.setDate(1);
  const startStr = monthStart.toISOString().slice(0, 10);

  const monthTx = transactions.filter((t) => t.date >= startStr && t.status === 'posted');
  const revenue = monthTx.filter((t) => t.type === 'income').reduce((acc, t) => addMoney(acc, t.amount), '0');
  const refunds = monthTx.filter((t) => t.type === 'income_refund').reduce((acc, t) => addMoney(acc, t.amount), '0');
  const netRevenue = subMoney(revenue, refunds);
  const expenses = monthTx.filter((t) => t.type === 'expense').reduce((acc, t) => addMoney(acc, t.amount), '0');
  const netResult = subMoney(netRevenue, expenses);
  const netMargin = Number(netRevenue) > 0 ? (Number(netResult) / Number(netRevenue)) * 100 : 0;

  if (!workspace) return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Foyda va zarar</h1>
        <p className="text-sm text-muted-foreground mt-1">Oylik hisobot</p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Boshqaruv natijasi</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Row label="Operatsion tushum" value={formatMoney(revenue, currency, locale)} />
          <Row label="Qaytarishlar" value={`− ${formatMoney(refunds, currency, locale)}`} />
          <div className="border-t pt-2">
            <Row label="Sof tushum" value={formatMoney(netRevenue, currency, locale)} bold />
          </div>
          <Row label="Operatsion xarajatlar" value={`− ${formatMoney(expenses, currency, locale)}`} />
          <div className="border-t pt-2">
            <Row label="Boshqaruv natijasi" value={formatMoney(netResult, currency, locale)} bold tone={Number(netResult) >= 0 ? 'income' : 'expense'} />
          </div>
          <div className="border-t pt-2">
            <Row label="Sof marja" value={`${netMargin.toFixed(1)}%`} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Naqd usulida</CardTitle></CardHeader>
        <CardContent>
          <Row label="Cash-basis natija" value={formatMoney(metrics?.cashBasis ?? '0', currency, locale)} bold tone={Number(metrics?.cashBasis ?? 0) >= 0 ? 'income' : 'expense'} />
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value, bold, tone }: { label: string; value: string; bold?: boolean; tone?: 'income' | 'expense' }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className={bold ? 'font-semibold' : 'text-muted-foreground'}>{label}</span>
      <span className={`font-financial ${bold ? 'font-semibold' : ''} ${tone === 'income' ? 'text-income' : tone === 'expense' ? 'text-expense' : ''}`}>{value}</span>
    </div>
  );
}
