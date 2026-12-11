'use client';

import * as React from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { toast } from 'sonner';
import { Plus, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { useAccounts } from '@/hooks/use-accounts';
import { useDashboardMetrics } from '@/hooks/use-dashboard-metrics';
import { accountRepository } from '@/lib/repositories/account-repository';
import { formatMoney } from '@/lib/finance/money';
import type { AccountType, CurrencyCode } from '@/types/domain';
import { todayIso } from '@/lib/utils/ids';

const TYPES: { value: AccountType; label: string }[] = [
  { value: 'cash', label: 'Naqd pul' },
  { value: 'bank', label: 'Bank hisobi' },
  { value: 'card', label: 'Debet karta' },
  { value: 'wallet', label: 'Elektron hamyon' },
  { value: 'savings', label: "Jamg'arma" },
  { value: 'other', label: 'Boshqa' },
];
const CURRENCIES: CurrencyCode[] = ['UZS', 'USD', 'EUR', 'RUB', 'GBP', 'KZT'];

export default function AccountsPage() {
  const t = useTranslations('accounts');
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { accounts, reload } = useAccounts(workspace?.id ?? null);
  const { metrics } = useDashboardMetrics(workspace?.id ?? null, 'month');
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState('');
  const [type, setType] = React.useState<AccountType>('cash');
  const [currency, setCurrency] = React.useState<CurrencyCode>('UZS');
  const [openingBalance, setOpeningBalance] = React.useState('0');
  const [submitting, setSubmitting] = React.useState(false);

  const balanceMap = new Map(metrics?.accountBalances.map((a) => [a.account.id, a.balance]) ?? []);

  const handleCreate = async () => {
    if (!workspace) return;
    if (!name.trim()) { toast.error('Nom kiriting'); return; }
    setSubmitting(true);
    try {
      await accountRepository.create({
        workspaceId: workspace.id,
        name: name.trim(),
        type,
        currency,
        openingBalance: openingBalance || '0',
        openingBalanceDate: todayIso(),
      });
      toast.success('Hisob yaratildi');
      setOpen(false);
      setName(''); setOpeningBalance('0');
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
          <h1 className="text-2xl font-semibold">{t('title')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{accounts.length} ta hisob</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" /> {t('newAccount')}</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('newAccount')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Nom *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Kassa" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Turi</Label>
                  <Select value={type} onValueChange={(v) => setType(v as AccountType)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {TYPES.map((tp) => <SelectItem key={tp.value} value={tp.value}>{tp.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Valyuta</Label>
                  <Select value={currency} onValueChange={(v) => setCurrency(v as CurrencyCode)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Boshlang'ich balans</Label>
                <Input type="text" inputMode="decimal" value={openingBalance} onChange={(e) => setOpeningBalance(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>Bekor</Button>
              <Button onClick={handleCreate} disabled={submitting}>
                {submitting ? 'Saqlanmoqda...' : 'Saqlash'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {accounts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Wallet className="h-6 w-6" />
            </div>
            <p className="text-muted-foreground">Hali hisoblar yo'q</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((a) => {
            const balance = balanceMap.get(a.id) ?? a.openingBalance;
            return (
              <Card key={a.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full" style={{ background: a.color }} />
                      <CardTitle className="text-base">{a.name}</CardTitle>
                    </div>
                    {!a.active && <span className="text-xs text-muted-foreground">arxiv</span>}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-semibold font-financial">
                    {formatMoney(balance, a.currency, locale)}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">{TYPES.find((tp) => tp.value === a.type)?.label}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
