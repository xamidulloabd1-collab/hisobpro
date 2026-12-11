'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { toast } from 'sonner';
import { Plus, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from '@/components/ui/dialog';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { useBudgets } from '@/hooks/use-budgets';
import { useCategories } from '@/hooks/use-categories';
import { budgetRepository } from '@/lib/repositories/budget-repository';
import { formatMoney } from '@/lib/finance/money';
import { todayIso } from '@/lib/utils/ids';

export default function BudgetsPage() {
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { budgets, reload } = useBudgets(workspace?.id ?? null);
  const { categories } = useCategories(workspace?.id ?? null, 'expense');

  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState('');
  const [planned, setPlanned] = React.useState('');
  const [startDate, setStartDate] = React.useState(todayIso());
  const [endDate, setEndDate] = React.useState(() => {
    const d = new Date(); d.setMonth(d.getMonth() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [submitting, setSubmitting] = React.useState(false);

  const currency = workspace?.baseCurrency ?? 'UZS';

  const handleCreate = async () => {
    if (!workspace) return;
    if (!name.trim() || !planned) { toast.error("Nom va rejani kiriting"); return; }
    const num = Number(planned);
    if (isNaN(num) || num <= 0) { toast.error("Reja musbat bo'lishi kerak"); return; }
    setSubmitting(true);
    try {
      await budgetRepository.create({
        workspaceId: workspace.id,
        name: name.trim(),
        scope: 'total_expenses',
        plannedAmount: planned,
        currency,
        startDate,
        endDate,
      });
      toast.success('Budjet yaratildi');
      setOpen(false);
      setName(''); setPlanned('');
      await reload();
    } catch (e) {
      console.error(e);
      toast.error('Xatolik');
    } finally { setSubmitting(false); }
  };

  if (!workspace) return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Budjetlar</h1>
          <p className="text-sm text-muted-foreground mt-1">{budgets.length} ta budjet</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" /> Yangi budjet</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Yangi budjet</DialogTitle></DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Nom *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Oylik xarajatlar" />
              </div>
              <div className="space-y-2">
                <Label>Reja summasi *</Label>
                <Input type="text" inputMode="decimal" value={planned} onChange={(e) => setPlanned(e.target.value)} placeholder="0.00" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Boshlanish</Label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Tugash</Label>
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>Bekor</Button>
              <Button onClick={handleCreate} disabled={submitting}>
                {submitting ? 'Yaratilmoqda...' : 'Yaratish'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {budgets.length === 0 ? (
        <Card><CardContent className="py-12 text-center">
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Target className="h-6 w-6" />
          </div>
          <p className="text-muted-foreground">Hali budjetlar yo'q</p>
        </CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {budgets.map((b) => {
            const statusColor = {
              within: 'text-income',
              approaching: 'text-warning',
              reached: 'text-warning',
              over: 'text-expense',
            }[b.status];
            const statusLabel = {
              within: "Budjetda",
              approaching: "Limitga yaqin",
              reached: "Limitga yetdi",
              over: "Budjetdan oshdi",
            }[b.status];
            return (
              <Card key={b.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{b.name}</CardTitle>
                    <Badge variant="outline" className={statusColor}>{statusLabel}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Reja</span>
                    <span className="font-financial font-medium">{formatMoney(b.plannedAmount, b.currency, locale)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Sarflandi</span>
                    <span className={`font-financial font-medium ${statusColor}`}>{formatMoney(b.actualSpending, b.currency, locale)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Qoldiq</span>
                    <span className="font-financial font-medium">{formatMoney(b.remaining, b.currency, locale)}</span>
                  </div>
                  <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full ${b.status === 'over' ? 'bg-expense' : b.status === 'approaching' ? 'bg-warning' : 'bg-primary'}`}
                      style={{ width: `${Math.min(b.utilization, 100)}%` }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground text-right">{b.utilization.toFixed(1)}%</div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
