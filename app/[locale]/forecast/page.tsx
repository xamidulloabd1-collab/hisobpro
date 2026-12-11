'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { TrendingUp, TrendingDown, Calculator } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { useDashboardMetrics } from '@/hooks/use-dashboard-metrics';
import { formatMoney, addMoney, subMoney } from '@/lib/finance/money';

export default function ForecastPage() {
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { metrics } = useDashboardMetrics(workspace?.id ?? null, 'month');
  const [projectedIn, setProjectedIn] = React.useState('0');
  const [projectedOut, setProjectedOut] = React.useState('0');

  const currency = workspace?.baseCurrency ?? 'UZS';
  const starting = metrics?.totalBalance ?? '0';
  const closing = subMoney(addMoney(starting, projectedIn || '0'), projectedOut || '0');

  if (!workspace) return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold">Cash Flow Prognozi</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Kelajakdagi pul oqimini hisoblang (taxminiy)
        </p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Calculator className="h-4 w-4" /> Prognoz parametrlari</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Joriy balans</Label>
            <Input value={formatMoney(starting, currency, locale)} disabled />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Kutilayotgan kirim</Label>
              <Input type="text" inputMode="decimal" value={projectedIn} onChange={(e) => setProjectedIn(e.target.value)} placeholder="0.00" />
            </div>
            <div className="space-y-2">
              <Label>Kutilayotgan chiqim</Label>
              <Input type="text" inputMode="decimal" value={projectedOut} onChange={(e) => setProjectedOut(e.target.value)} placeholder="0.00" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-primary/5 to-info/5">
        <CardHeader><CardTitle className="text-base">Prognoz natijasi</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Boshlang'ich balans</span>
            <span className="font-financial font-medium">{formatMoney(starting, currency, locale)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-1"><TrendingUp className="h-3 w-3 text-income" /> + Kirim</span>
            <span className="font-financial text-income">+{formatMoney(projectedIn || '0', currency, locale)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-1"><TrendingDown className="h-3 w-3 text-expense" /> − Chiqim</span>
            <span className="font-financial text-expense">−{formatMoney(projectedOut || '0', currency, locale)}</span>
          </div>
          <div className="border-t pt-3 flex justify-between">
            <span className="font-semibold">Yakuniy balans</span>
            <span className={`font-financial font-semibold text-lg ${Number(closing) >= 0 ? 'text-income' : 'text-expense'}`}>
              {formatMoney(closing, currency, locale)}
            </span>
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-center">
        Bu faqat taxminiy hisob. Haqiqiy natija farq qilishi mumkin.
      </p>
    </div>
  );
}
