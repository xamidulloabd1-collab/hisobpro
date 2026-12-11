'use client';

import * as React from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Plus, TrendingUp, TrendingDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { useTransactions } from '@/hooks/use-transactions';
import { useAccounts } from '@/hooks/use-accounts';
import { formatMoney } from '@/lib/finance/money';
import { formatDate } from '@/lib/utils';

export default function TransactionsPage() {
  const t = useTranslations('transactions');
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { transactions, loading } = useTransactions(workspace?.id ?? null);
  const { accounts } = useAccounts(workspace?.id ?? null);

  const accountMap = new Map(accounts.map((a) => [a.id, a]));

  if (!workspace) {
    return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t('title')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{transactions.length} ta tranzaksiya</p>
        </div>
        <Button asChild>
          <Link href={`/${locale}/transactions/new`}>
            <Plus className="h-4 w-4 mr-2" /> {t('newTransaction')}
          </Link>
        </Button>
      </div>

      {loading ? (
        <div className="py-8 text-center text-muted-foreground">Yuklanmoqda...</div>
      ) : transactions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Hali tranzaksiyalar yo'q
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {transactions.map((t) => {
                const acc = accountMap.get(t.accountId);
                return (
                  <div key={t.id} className="flex items-center justify-between p-3 hover:bg-muted/50">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className={`h-9 w-9 shrink-0 rounded-full flex items-center justify-center ${
                        t.type === 'income' ? 'bg-income/10 text-income' : 'bg-expense/10 text-expense'
                      }`}>
                        {t.type === 'income' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{t.description}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-2">
                          <span>{formatDate(t.date)}</span>
                          {acc && <><span>•</span><span>{acc.name}</span></>}
                          <Badge variant="outline" className="text-[10px]">{t.status}</Badge>
                        </div>
                      </div>
                    </div>
                    <div className={`font-financial text-sm font-medium whitespace-nowrap ${t.type === 'income' ? 'text-income' : 'text-expense'}`}>
                      {t.type === 'income' ? '+' : '−'} {formatMoney(t.amount, t.currency, locale)}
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
