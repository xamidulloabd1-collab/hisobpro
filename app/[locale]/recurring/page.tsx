'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { toast } from 'sonner';
import { Plus, Repeat, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { useAccounts } from '@/hooks/use-accounts';
import { getDB } from '@/lib/storage/db';
import { generateId, nowIso, todayIso } from '@/lib/utils/ids';
import { formatMoney } from '@/lib/finance/money';
import type { RecurringRule, RecurrenceFrequency, CurrencyCode, TransactionType } from '@/types/domain';

export default function RecurringPage() {
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { accounts } = useAccounts(workspace?.id ?? null);

  const [rules, setRules] = React.useState<RecurringRule[]>([]);
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState('');
  const [type, setType] = React.useState<TransactionType>('expense');
  const [accountId, setAccountId] = React.useState('');
  const [amount, setAmount] = React.useState('');
  const [frequency, setFrequency] = React.useState<RecurrenceFrequency>('monthly');
  const [startDate, setStartDate] = React.useState(todayIso());
  const [submitting, setSubmitting] = React.useState(false);

  const reload = React.useCallback(async () => {
    if (!workspace) return;
    const list = await getDB().recurringRules.where('workspaceId').equals(workspace.id).toArray();
    setRules(list);
  }, [workspace]);

  React.useEffect(() => { reload(); }, [reload]);

  React.useEffect(() => {
    if (accounts.length > 0 && !accountId) setAccountId(accounts[0]!.id);
  }, [accounts, accountId]);

  const handleCreate = async () => {
    if (!workspace || !name.trim() || !amount) { toast.error("Nom va summani kiriting"); return; }
    if (!accountId) { toast.error('Hisobni tanlang'); return; }
    const acc = accounts.find((a) => a.id === accountId);
    if (!acc) return;
    setSubmitting(true);
    try {
      const now = nowIso();
      const rule: RecurringRule = {
        id: generateId('rec'),
        workspaceId: workspace.id,
        name: name.trim(),
        template: {
          type,
          accountId,
          amount,
          currency: acc.currency as CurrencyCode,
          date: startDate,
          description: name.trim(),
          tags: [],
          attachmentIds: [],
        },
        frequency,
        interval: 1,
        startDate,
        nextOccurrenceDate: startDate,
        generationMode: 'draft',
        active: true,
        occurrenceCount: 0,
        createdAt: now,
        updatedAt: now,
      };
      await getDB().recurringRules.add(rule);
      toast.success('Takroriy qoida yaratildi');
      setOpen(false);
      setName(''); setAmount('');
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
          <h1 className="text-2xl font-semibold">Takroriy tranzaksiyalar</h1>
          <p className="text-sm text-muted-foreground mt-1">{rules.length} ta qoida</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" /> Yangi qoida</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Yangi takroriy qoida</DialogTitle></DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Nom *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ofis ijarasi" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Turi</Label>
                  <Select value={type} onValueChange={(v) => { if (v) setType(v as TransactionType); }}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="income">Daromad</SelectItem>
                      <SelectItem value="expense">Xarajat</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Hisob</Label>
                  <Select value={accountId} onValueChange={(v) => { if (v) setAccountId(v); }}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {accounts.map((a) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Summa *</Label>
                  <Input type="text" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
                </div>
                <div className="space-y-2">
                  <Label>Davriylik</Label>
                  <Select value={frequency} onValueChange={(v) => { if (v) setFrequency(v as RecurrenceFrequency); }}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Kunlik</SelectItem>
                      <SelectItem value="weekly">Haftalik</SelectItem>
                      <SelectItem value="monthly">Oylik</SelectItem>
                      <SelectItem value="quarterly">Choraklik</SelectItem>
                      <SelectItem value="yearly">Yillik</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Boshlanish sanasi</Label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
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

      {rules.length === 0 ? (
        <Card><CardContent className="py-12 text-center">
          <Repeat className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
          <p className="text-muted-foreground">Hali takroriy qoidalar yo'q</p>
          <p className="text-xs text-muted-foreground mt-1">Oylik ijara, obuna, ish haqi kabi takroriy to'lovlar uchun</p>
        </CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {rules.map((r) => (
            <Card key={r.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center justify-between">
                  <span>{r.name}</span>
                  <Badge variant={r.active ? 'default' : 'secondary'}>{r.active ? 'Faol' : 'Pauza'}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Summa</span>
                  <span className="font-financial font-medium">{formatMoney(r.template.amount, r.template.currency, locale)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Davriylik</span>
                  <span className="capitalize">{r.frequency}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Keyingi</span>
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{r.nextOccurrenceDate}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
