'use client';

import * as React from 'react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { Plus, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { useTransactions } from '@/hooks/use-transactions';
import { useAccounts } from '@/hooks/use-accounts';
import { formatMoney, addMoney } from '@/lib/finance/money';
import { formatDate } from '@/lib/utils';

export default function IncomePage() {
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { transactions } = useTransactions(workspace?.id ?? null);
  const { accounts } = useAccounts(workspace?.id ?? null);

  const income = transactions.filter((t) => t.type === 'income' && t.status === 'posted');
  const total = income.reduce((acc, t) => addMoney(acc, t.amount), '0');
  const accountMap = new Map(accounts.map((a) => [a.id, a]));
  const currency = workspace?.baseCurrency ?? 'UZS';

  if (!workspace) return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Daromadlar</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Jami: <span className="font-financial font-medium text-income">{formatMoney(total, currency, locale)}</span>
          </p>
        </div>
        <Button asChild>
          <Link href={`/${locale}/transactions/new`}>
            <Plus className="h-4 w-4 mr-2" /> Daromad qo'shish
          </Link>
        </Button>
      </div>

      {income.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <TrendingUp className="h-10 w-10 mx-auto mb-3 text-income/50" />
            <p className="text-muted-foreground">Hali daromadlar yo'q</p>
          </CardContent>
        </Card>
      ) : (
        <Card><CardContent className="p-0"><div className="divide-y">
          {income.map((t) => (
            <div key={t.id} className="flex items-center justify-between p-3 hover:bg-muted/50">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="h-9 w-9 shrink-0 rounded-full flex items-center justify-center bg-income/10 text-income">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{t.description}</div>
                  <div className="text-xs text-muted-foreground">
                    {formatDate(t.date)} • {accountMap.get(t.accountId)?.name ?? '?'}
                  </div>
                </div>
              </div>
              <div className="font-financial text-sm font-medium text-income whitespace-nowrap">
                + {formatMoney(t.amount, t.currency, locale)}
              </div>
            </div>
          ))}
        </div></CardContent></Card>
      )}
    </div>
  );
}
