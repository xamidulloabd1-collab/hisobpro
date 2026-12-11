'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { toast } from 'sonner';
import { Plus, Users, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { useReceivables } from '@/hooks/use-receivables';
import { receivableRepository } from '@/lib/repositories/receivable-repository';
import { settlementRepository } from '@/lib/repositories/settlement-repository';
import { getDB } from '@/lib/storage/db';
import { formatMoney } from '@/lib/finance/money';
import { formatDate } from '@/lib/utils';
import { todayIso } from '@/lib/utils/ids';
import type { Settlement } from '@/types/domain';

export default function ReceivablesPage() {
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { accounts } = useAccounts(workspace?.id ?? null);
  const { receivables, reload } = useReceivables(workspace?.id ?? null);

  const [createOpen, setCreateOpen] = React.useState(false);
  const [refNum, setRefNum] = React.useState('');
  const [desc, setDesc] = React.useState('');
  const [amount, setAmount] = React.useState('');
  const [recogDate, setRecogDate] = React.useState(todayIso());
  const [dueDate, setDueDate] = React.useState(todayIso());
  const [submitting, setSubmitting] = React.useState(false);

  // Settlement dialog
  const [settleOpen, setSettleOpen] = React.useState(false);
  const [settleReceivableId, setSettleReceivableId] = React.useState<string | null>(null);
  const [settleAmount, setSettleAmount] = React.useState('');
  const [settleAccount, setSettleAccount] = React.useState('');
  const [settleSettlements, setSettleSettlements] = React.useState<Settlement[]>([]);

  const currency = workspace?.baseCurrency ?? 'UZS';

  const handleCreate = async () => {
    if (!workspace) return;
    if (!desc.trim() || !amount) { toast.error('Tavsif va summani kiriting'); return; }
    const num = Number(amount);
    if (isNaN(num) || num <= 0) { toast.error("Summa musbat bo'lishi kerak"); return; }
    setSubmitting(true);
    try {
      await receivableRepository.create({
        workspaceId: workspace.id,
        referenceNumber: refNum || `R-${Date.now()}`,
        description: desc,
        originalAmount: amount,
        currency,
        recognitionDate: recogDate,
        dueDate,
      });
      toast.success('Debitor yaratildi');
      setCreateOpen(false);
      setDesc(''); setAmount(''); setRefNum('');
      await reload();
    } catch (e) {
      console.error(e);
      toast.error('Xatolik');
    } finally { setSubmitting(false); }
  };

  const openSettle = async (recvId: string) => {
    setSettleReceivableId(recvId);
    setSettleAmount('');
    setSettleOpen(true);
    if (accounts.length > 0) setSettleAccount(accounts[0]!.id);
    const stls = await settlementRepository.listByObligation(recvId);
    setSettleSettlements(stls);
  };

  const handleSettle = async () => {
    if (!workspace || !settleReceivableId) return;
    if (!settleAccount) { toast.error('Hisobni tanlang'); return; }
    setSubmitting(true);
    try {
      const acc = accounts.find((a) => a.id === settleAccount);
      await settlementRepository.record({
        workspaceId: workspace.id,
        obligationType: 'receivable',
        obligationId: settleReceivableId,
        accountId: settleAccount,
        amount: settleAmount,
        currency: acc?.currency ?? currency,
        date: todayIso(),
      });
      toast.success("To'lov qayd etildi");
      setSettleOpen(false);
      await reload();
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : 'Xatolik');
    } finally { setSubmitting(false); }
  };

  const calcOutstanding = (recvId: string, original: string) => {
    const settled = settleSettlements
      .filter((s) => s.obligationId === recvId)
      .reduce((acc, s) => acc + Number(s.amount), 0);
    const rem = Number(original) - settled;
    return rem > 0 ? String(rem) : '0';
  };

  if (!workspace) return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Debitorlar</h1>
          <p className="text-sm text-muted-foreground mt-1">{receivables.length} ta debitor</p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" /> Yangi debitor</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Yangi debitor</DialogTitle></DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Hujjat raqami</Label>
                <Input value={refNum} onChange={(e) => setRefNum(e.target.value)} placeholder="R-001" />
              </div>
              <div className="space-y-2">
                <Label>Tavsif *</Label>
                <Input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Xizmat ko'rsatish" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Summa *</Label>
                  <Input type="text" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
                </div>
                <div className="space-y-2">
                  <Label>Valyuta</Label>
                  <Input value={currency} disabled />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Qayd sanasi</Label>
                  <Input type="date" value={recogDate} onChange={(e) => setRecogDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>To'lov muddati</Label>
                  <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setCreateOpen(false)}>Bekor</Button>
              <Button onClick={handleCreate} disabled={submitting}>
                {submitting ? 'Yaratilmoqda...' : 'Yaratish'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {receivables.length === 0 ? (
        <Card><CardContent className="py-12 text-center">
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Users className="h-6 w-6" />
          </div>
          <p className="text-muted-foreground">Hali debitorlar yo'q</p>
        </CardContent></Card>
      ) : (
        <Card><CardContent className="p-0"><div className="divide-y">
          {receivables.map((r) => (
            <div key={r.id} className="flex items-center justify-between p-3 hover:bg-muted/50">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium truncate">{r.description}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                  <span>{r.referenceNumber}</span>
                  <span>•</span>
                  <span>Muddat: {formatDate(r.dueDate)}</span>
                  <Badge variant="outline" className="text-[10px]">{r.status}</Badge>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="font-financial text-sm font-medium">
                  {formatMoney(r.originalAmount, r.currency, locale)}
                </div>
                {r.status !== 'settled' && r.status !== 'cancelled' && (
                  <Button size="sm" variant="outline" onClick={() => openSettle(r.id)}>
                    <CheckCircle2 className="h-3 w-3 mr-1" /> To'lov
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div></CardContent></Card>
      )}

      <Dialog open={settleOpen} onOpenChange={setSettleOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>To'lovni qayd etish</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Hisob *</Label>
              <Select value={settleAccount} onValueChange={(v) => { if (v) setSettleAccount(v); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {accounts.map((a) => <SelectItem key={a.id} value={a.id}>{a.name} ({a.currency})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Summa *</Label>
              <Input type="text" inputMode="decimal" value={settleAmount} onChange={(e) => setSettleAmount(e.target.value)} placeholder="0.00" />
            </div>
            {settleReceivableId && (
              <div className="text-xs text-muted-foreground">
                Qoldiq: {formatMoney(
                  calcOutstanding(settleReceivableId, receivables.find((r) => r.id === settleReceivableId)?.originalAmount ?? '0'),
                  currency, locale
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setSettleOpen(false)}>Bekor</Button>
            <Button onClick={handleSettle} disabled={submitting}>
              {submitting ? 'Saqlanmoqda...' : 'Qayd etish'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
