'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { useAccounts } from '@/hooks/use-accounts';
import { useCategories } from '@/hooks/use-categories';
import { transactionRepository } from '@/lib/repositories/transaction-repository';
import type { TransactionType } from '@/types/domain';
import { todayIso } from '@/lib/utils/ids';

export default function NewTransactionPage() {
  const router = useRouter();
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { accounts } = useAccounts(workspace?.id ?? null);
  const { categories } = useCategories(workspace?.id ?? null);

  const [type, setType] = React.useState<TransactionType>('income');
  const [accountId, setAccountId] = React.useState('');
  const [categoryId, setCategoryId] = React.useState('');
  const [amount, setAmount] = React.useState('');
  const [date, setDate] = React.useState(todayIso());
  const [description, setDescription] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (accounts.length > 0 && !accountId) {
      setAccountId(accounts[0]!.id);
    }
  }, [accounts, accountId]);

  const filteredCategories = categories.filter((c) => c.type === type);

  const handleSubmit = async (asDraft = false) => {
    if (!workspace) { toast.error('Ish maydoni topilmadi'); return; }
    if (!accountId) { toast.error('Hisobni tanlang'); return; }
    const numAmount = Number(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) { toast.error("Summa musbat bo'lishi kerak"); return; }
    if (!description.trim()) { toast.error('Tavsif kiriting'); return; }

    setSubmitting(true);
    try {
      const account = accounts.find((a) => a.id === accountId);
      await transactionRepository.create({
        workspaceId: workspace.id,
        type,
        accountId,
        categoryId: categoryId || undefined,
        amount: String(numAmount),
        currency: account?.currency ?? workspace.baseCurrency,
        date,
        description: description.trim(),
        status: asDraft ? 'draft' : 'posted',
      });
      toast.success(asDraft ? 'Qoralama saqlandi' : 'Tranzaksiya qayd etildi');
      router.push(`/${locale}/dashboard`);
    } catch (e) {
      console.error(e);
      toast.error('Saqlashda xatolik');
    } finally {
      setSubmitting(false);
    }
  };

  if (!workspace) {
    return (
      <div className="py-12 text-center">
        <p className="mb-4">Ish maydoni topilmadi</p>
        <Button asChild>
          <Link href={`/${locale}/onboarding`}>Ish maydoni yaratish</Link>
        </Button>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="mx-auto max-w-2xl py-12 text-center">
        <p className="mb-4">Avval hisob yarating</p>
        <Button asChild>
          <Link href={`/${locale}/onboarding`}>Hisob yaratish</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Button variant="ghost" size="sm" asChild className="mb-4">
        <Link href={`/${locale}/dashboard`}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Orqaga
        </Link>
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>Yangi tranzaksiya</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Turi</Label>
              <Select value={type} onValueChange={(v) => { if (v) { setType(v as TransactionType); setCategoryId(''); } }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Daromad</SelectItem>
                  <SelectItem value="expense">Xarajat</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Sana</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Hisob *</Label>
            <Select value={accountId} onValueChange={(v) => { if (v) setAccountId(v); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {accounts.map((a) => (
                  <SelectItem key={a.id} value={a.id}>{a.name} ({a.currency})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Kategoriya</Label>
            <Select value={categoryId} onValueChange={(v) => { if (v) setCategoryId(v); }}>
              <SelectTrigger><SelectValue placeholder="Tanlang (ixtiyoriy)" /></SelectTrigger>
              <SelectContent>
                {filteredCategories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Summa *</Label>
            <Input type="text" inputMode="decimal" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>Tavsif *</Label>
            <Input placeholder="Nima uchun?" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div className="flex gap-2 pt-2">
            <Button onClick={() => handleSubmit(false)} disabled={submitting} className="flex-1">
              {submitting ? 'Saqlanmoqda...' : 'Saqlash'}
            </Button>
            <Button onClick={() => handleSubmit(true)} disabled={submitting} variant="outline">
              Qoralama
            </Button>
            <Button onClick={() => router.back()} variant="ghost" disabled={submitting}>
              Bekor
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
