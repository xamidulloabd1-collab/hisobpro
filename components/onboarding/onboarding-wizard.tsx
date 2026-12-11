'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, Check, Building2, Wallet, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { workspaceRepository } from '@/lib/repositories/workspace-repository';
import { accountRepository } from '@/lib/repositories/account-repository';
import { useAppStore } from '@/stores/app-store';
import type { CurrencyCode, AccountType } from '@/types/domain';
import { generateId } from '@/lib/utils/ids';

interface OnboardingWizardProps {
  onComplete?: () => void;
}

const STEPS = [
  { key: 'business', label: "Biznes ma'lumotlari", icon: Building2 },
  { key: 'accounts', label: "Boshlang'ich hisoblar", icon: Wallet },
  { key: 'categories', label: "Kategoriyalar", icon: Tag },
];

const CURRENCIES: CurrencyCode[] = ['UZS', 'USD', 'EUR', 'RUB', 'GBP', 'KZT'];
const ACCOUNT_TYPES: { value: AccountType; label: string }[] = [
  { value: 'cash', label: 'Naqd pul' },
  { value: 'bank', label: 'Bank hisobi' },
  { value: 'card', label: 'Debet karta' },
  { value: 'wallet', label: 'Elektron hamyon' },
  { value: 'savings', label: "Jamg'arma" },
  { value: 'other', label: 'Boshqa' },
];

interface AccountRow {
  tempId: string;
  name: string;
  type: AccountType;
  openingBalance: string;
}

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const router = useRouter();
  const locale = useLocale();
  const { setActiveWorkspace } = useAppStore();
  const [step, setStep] = React.useState(0);
  const [submitting, setSubmitting] = React.useState(false);

  const [workspaceName, setWorkspaceName] = React.useState('');
  const [businessName, setBusinessName] = React.useState('');
  const [businessType, setBusinessType] = React.useState('retail');
  const [currency, setCurrency] = React.useState<CurrencyCode>('UZS');

  const [accounts, setAccounts] = React.useState<AccountRow[]>([
    { tempId: generateId('tmp'), name: 'Kassa', type: 'cash', openingBalance: '0' },
  ]);

  const addAccountRow = () => {
    setAccounts((prev) => [
      ...prev,
      { tempId: generateId('tmp'), name: '', type: 'bank', openingBalance: '0' },
    ]);
  };
  const removeAccountRow = (tempId: string) => {
    setAccounts((prev) => prev.filter((a) => a.tempId !== tempId));
  };
  const updateAccountRow = (tempId: string, patch: Partial<AccountRow>) => {
    setAccounts((prev) => prev.map((a) => (a.tempId === tempId ? { ...a, ...patch } : a)));
  };

  const canNext = () => {
    if (step === 0) return Boolean(workspaceName.trim() && businessName.trim());
    if (step === 1) return accounts.length > 0 && accounts.every((a) => a.name.trim());
    return true;
  };

  const handleFinish = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const ws = await workspaceRepository.create({
        name: workspaceName.trim(),
        businessName: businessName.trim(),
        businessType,
        baseCurrency: currency,
        timezone: 'Asia/Tashkent',
        financialYearStart: 1,
      });
      for (const a of accounts) {
        if (!a.name.trim()) continue;
        await accountRepository.create({
          workspaceId: ws.id,
          name: a.name.trim(),
          type: a.type,
          currency,
          openingBalance: a.openingBalance || '0',
          openingBalanceDate: new Date().toISOString().slice(0, 10),
        });
      }
      setActiveWorkspace(ws.id);
      toast.success('Ish maydoni yaratildi');
      onComplete?.();
      router.push(`/${locale}/dashboard`);
    } catch (e) {
      console.error(e);
      toast.error('Xatolik yuz berdi');
    } finally {
      setSubmitting(false);
    }
  };

  const currentStep = STEPS[step]!;

  return (
    <div className="mx-auto max-w-2xl py-8 px-4">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">HisobPro'ga xush kelibsiz</h1>
        <p className="text-muted-foreground mt-1">
          Bir necha qadamda ish maydoningizni sozlaymiz
        </p>
      </div>

      <div className="mb-6 flex items-center gap-2">
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const active = i === step;
          const done = i < step;
          return (
            <React.Fragment key={s.key}>
              <div className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm ${
                active ? 'bg-primary text-primary-foreground' :
                done ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
              }`}>
                {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                <span className="hidden sm:inline">{s.label}</span>
              </div>
              {i < STEPS.length - 1 && <div className="flex-1 h-px bg-border" />}
            </React.Fragment>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{currentStep.label}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === 0 && (
            <>
              <div className="space-y-2">
                <Label htmlFor="wsName">Ish maydoni nomi *</Label>
                <Input id="wsName" placeholder="Masalan: Nova Digital" value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bizName">Biznes nomi *</Label>
                <Input id="bizName" placeholder="Masalan: Nova Digital MChJ" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Biznes turi</Label>
                  <Select value={businessType} onValueChange={(v) => { if (v) setBusinessType(v); }}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="retail">Chakana savdo</SelectItem>
                      <SelectItem value="service">Xizmatlar</SelectItem>
                      <SelectItem value="it">IT</SelectItem>
                      <SelectItem value="agency">Agentlik</SelectItem>
                      <SelectItem value="restaurant">Restoran</SelectItem>
                      <SelectItem value="education">Ta'lim</SelectItem>
                      <SelectItem value="freelance">Frilans</SelectItem>
                      <SelectItem value="other">Boshqa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Asosiy valyuta</Label>
                  <Select value={currency} onValueChange={(v) => { if (v) setCurrency(v as CurrencyCode); }}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <p className="text-sm text-muted-foreground">
                Moliyani kuzatishni boshlash uchun kamida bitta hisob yarating
              </p>
              {accounts.map((a) => (
                <div key={a.tempId} className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto] items-end border rounded-md p-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Hisob nomi</Label>
                    <Input placeholder="Kassa" value={a.name} onChange={(e) => updateAccountRow(a.tempId, { name: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Turi</Label>
                    <Select value={a.type} onValueChange={(v) => { if (v) updateAccountRow(a.tempId, { type: v as AccountType }); }}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {ACCOUNT_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Boshlang'ich balans</Label>
                    <Input type="text" inputMode="decimal" value={a.openingBalance} onChange={(e) => updateAccountRow(a.tempId, { openingBalance: e.target.value })} />
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removeAccountRow(a.tempId)} disabled={accounts.length === 1}>
                    ×
                  </Button>
                </div>
              ))}
              <Button variant="outline" onClick={addAccountRow}>+ Hisob qo'shish</Button>
            </>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Standart kategoriyalar avtomatik yaratiladi (8 daromad + 14 xarajat).
              </p>
              <div className="rounded-md bg-muted p-3 text-sm">
                <div className="font-medium mb-1">Daromad kategoriyalari:</div>
                <div className="text-muted-foreground">Mahsulot sotish, Xizmat ko'rsatish, Obuna daromadi, ...</div>
              </div>
              <div className="rounded-md bg-muted p-3 text-sm">
                <div className="font-medium mb-1">Xarajat kategoriyalari:</div>
                <div className="text-muted-foreground">Ijara, Ish haqi, Kommunal, Internet, Reklama, ...</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="mt-6 flex justify-between">
        <Button variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Orqaga
        </Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={() => setStep((s) => s + 1)} disabled={!canNext()}>
            Keyingi <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        ) : (
          <Button onClick={handleFinish} disabled={submitting}>
            {submitting ? 'Yaratilmoqda...' : 'Yakunlash'}
          </Button>
        )}
      </div>
    </div>
  );
}
