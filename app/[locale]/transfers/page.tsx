'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { toast } from 'sonner';
import { Plus, ArrowRightLeft } from 'lucide-react';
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
import { useTransfers } from '@/hooks/use-transfers';
import { transferRepository } from '@/lib/repositories/transfer-repository';
import { formatMoney } from '@/lib/finance/money';
import { formatDate } from '@/lib/utils';
import { todayIso } from '@/lib/utils/ids';

export default function TransfersPage() {
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { accounts } = useAccounts(workspace?.id ?? null);
  const { transfers, reload } = useTransfers(workspace?.id ?? null);

  const [open, setOpen] = React.useState(false);
  const [sourceId, setSourceId] = React.useState('');
  const [destId, setDestId] = React.useState('');
  const [amount, setAmount] = React.useState('');
  const [fee, setFee] = React.useState('');
  const [date, setDate] = React.useState(todayIso());
  const [description, setDescription] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  const accountMap = new Map(accounts.map((a) => [a.id, a]));
  const sourceAcc = accountMap.get(sourceId);
  const destAcc = accountMap.get(destId);

  React.useEffect(() => {
    if (accounts.length >= 2 && !sourceId) {
      setSourceId(accounts[0]!.id);
      setDestId(accounts[1]!.id);
    }
  }, [accounts, sourceId]);

  const handleCreate = async () => {
    if (!workspace) return;
    if (!sourceId || !destId) { toast.error('Hisoblarni tanlang'); return; }
    if (sourceId === destId) { toast.error("Manba va qabul hisoblari farq qilishi kerak"); return; }
    const numAmount = Number(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) { toast.error("Summa musbat bo'lishi kerak"); return; }
    if (!sourceAcc || !destAcc) return;

    setSubmitting(true);
    try {
      const isSameCurrency = sourceAcc.currency === destAcc.currency;
      const destAmount = isSameCurrency ? amount : amount;
      await transferRepository.create({
        workspaceId: workspace.id,
        sourceAccountId: sourceId,
        destinationAccountId: destId,
        sourceAmount: amount,
        sourceCurrency: sourceAcc.currency,
        destinationAmount: destAmount,
        destinationCurrency: destAcc.currency,
        exchangeRate: isSameCurrency ? '1' : undefined,
        feeAmount: fee || undefined,
        feeAccountId: fee ? sourceId : undefined,
        date,
        description: description || "Hisoblar orasida o'tkazma",
      });
      toast.success("O'tkazma amalga oshirildi");
      setOpen(false);
      setAmount(''); setFee(''); setDescription('');
      await reload();
    } catch (e) {
      console.error(e);
      toast.error('Xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  if (!workspace) {
    return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">O'tkazmalar</h1>
          <p className="text-sm text-muted-foreground mt-1">{transfers.length} ta o'tkazma</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button disabled={accounts.length < 2}>
              <Plus className="h-4 w-4 mr-2" /> Yangi o'tkazma
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Yangi o'tkazma</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Qayerdan</Label>
                <Select value={sourceId} onValueChange={(v) => { if (v) setSourceId(v); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {accounts.map((a) => <SelectItem key={a.id} value={a.id}>{a.name} ({a.currency})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Qayerga</Label>
                <Select value={destId} onValueChange={(v) => { if (v) setDestId(v); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {accounts.filter((a) => a.id !== sourceId).map((a) => (
                      <SelectItem key={a.id} value={a.id}>{a.name} ({a.currency})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Summa *</Label>
                  <Input type="text" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
                </div>
                <div className="space-y-2">
                  <Label>Komissiya</Label>
                  <Input type="text" inputMode="decimal" value={fee} onChange={(e) => setFee(e.target.value)} placeholder="0.00" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Sana</Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Tavsif</Label>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="O'tkazma tavsifi" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>Bekor</Button>
              <Button onClick={handleCreate} disabled={submitting}>
                {submitting ? 'Amalga oshirilmoqda...' : "O'tkazish"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {accounts.length < 2 && (
        <Card>
          <CardContent className="py-6 text-center text-muted-foreground">
            O'tkazma uchun kamida 2 ta hisob kerak
          </CardContent>
        </Card>
      )}

      {transfers.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ArrowRightLeft className="h-6 w-6" />
            </div>
            <p className="text-muted-foreground">Hali o'tkazmalar yo'q</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {transfers.map((tr) => {
                const src = accountMap.get(tr.sourceAccountId);
                const dst = accountMap.get(tr.destinationAccountId);
                return (
                  <div key={tr.id} className="flex items-center justify-between p-3 hover:bg-muted/50">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="h-9 w-9 shrink-0 rounded-full flex items-center justify-center bg-primary/10 text-primary">
                        <ArrowRightLeft className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">
                          {src?.name ?? '?'} → {dst?.name ?? '?'}
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center gap-2">
                          <span>{formatDate(tr.date)}</span>
                          {tr.feeAmount && <span>• komissiya {formatMoney(tr.feeAmount, tr.sourceCurrency, locale)}</span>}
                          <Badge variant="outline" className="text-[10px]">{tr.status}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="font-financial text-sm font-medium whitespace-nowrap">
                      {formatMoney(tr.sourceAmount, tr.sourceCurrency, locale)}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
