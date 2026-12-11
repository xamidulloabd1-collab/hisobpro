'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { Calendar as CalIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { getDB } from '@/lib/storage/db';
import { useTransactions } from '@/hooks/use-transactions';
import { useReceivables } from '@/hooks/use-receivables';
import { usePayables } from '@/hooks/use-payables';
import { formatMoney } from '@/lib/finance/money';
import { formatDate } from '@/lib/utils';

export default function CalendarPage() {
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { transactions } = useTransactions(workspace?.id ?? null);
  const { receivables } = useReceivables(workspace?.id ?? null);
  const { payables } = usePayables(workspace?.id ?? null);
  const [current, setCurrent] = React.useState(new Date());

  const year = current.getFullYear();
  const month = current.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startWeekday = firstDay.getDay();

  const monthEvents = React.useMemo(() => {
    const map: Record<number, Array<{ type: string; label: string; amount?: string; currency?: string }>> = {};
    for (const t of transactions) {
      const d = new Date(t.date);
      if (d.getFullYear() === year && d.getMonth() === month && t.status === 'posted') {
        const day = d.getDate();
        if (!map[day]) map[day] = [];
        map[day].push({ type: t.type, label: t.description, amount: t.amount, currency: t.currency });
      }
    }
    for (const r of receivables) {
      const d = new Date(r.dueDate);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const day = d.getDate();
        if (!map[day]) map[day] = [];
        map[day].push({ type: 'receivable_due', label: r.description, amount: r.originalAmount, currency: r.currency });
      }
    }
    for (const p of payables) {
      const d = new Date(p.dueDate);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const day = d.getDate();
        if (!map[day]) map[day] = [];
        map[day].push({ type: 'payable_due', label: p.description, amount: p.originalAmount, currency: p.currency });
      }
    }
    return map;
  }, [transactions, receivables, payables, year, month]);

  const monthName = current.toLocaleDateString(locale === 'uz' ? 'uz-UZ' : locale === 'ru' ? 'ru-RU' : 'en-US', { month: 'long', year: 'numeric' });

  const cells: React.ReactNode[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(<div key={`empty-${i}`} className="aspect-square bg-muted/20" />);
  for (let d = 1; d <= daysInMonth; d++) {
    const events = monthEvents[d] ?? [];
    const today = new Date();
    const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;
    cells.push(
      <div key={d} className={`aspect-square border p-1.5 text-xs overflow-hidden ${isToday ? 'bg-primary/10' : ''}`}>
        <div className={`font-medium ${isToday ? 'text-primary' : ''}`}>{d}</div>
        <div className="space-y-0.5 mt-1">
          {events.slice(0, 2).map((e, i) => (
            <div key={i} className={`truncate text-[10px] ${e.type === 'income' ? 'text-income' : e.type === 'expense' ? 'text-expense' : 'text-info'}`}>
              {e.amount ? formatMoney(e.amount, e.currency ?? 'UZS', locale) : e.label}
            </div>
          ))}
          {events.length > 2 && <div className="text-[10px] text-muted-foreground">+{events.length - 2}</div>}
        </div>
      </div>
    );
  }

  if (!workspace) return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Kalendar</h1>
          <p className="text-sm text-muted-foreground mt-1">{monthName}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={() => setCurrent(new Date(year, month - 1, 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" onClick={() => setCurrent(new Date())}>Bugun</Button>
          <Button variant="outline" size="icon" onClick={() => setCurrent(new Date(year, month + 1, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-7 gap-0 mb-2">
            {['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'].map((d) => (
              <div key={d} className="text-xs font-medium text-muted-foreground text-center p-2">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-0 border-l border-t">
            {cells}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Belgilar</CardTitle></CardHeader>
        <CardContent className="flex gap-4 text-xs">
          <div className="flex items-center gap-1"><div className="h-2 w-2 rounded-full bg-income" /> Daromad</div>
          <div className="flex items-center gap-1"><div className="h-2 w-2 rounded-full bg-expense" /> Xarajat</div>
          <div className="flex items-center gap-1"><div className="h-2 w-2 rounded-full bg-info" /> Qarzdorlik</div>
        </CardContent>
      </Card>
    </div>
  );
}
