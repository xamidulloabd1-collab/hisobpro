'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { toast } from 'sonner';
import { Trash2, RotateCcw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { useTransactions } from '@/hooks/use-transactions';
import { transactionRepository } from '@/lib/repositories/transaction-repository';
import { formatMoney } from '@/lib/finance/money';
import { formatDate } from '@/lib/utils';

export default function TrashPage() {
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { transactions, reload } = useTransactions(workspace?.id ?? null);

  const voided = transactions.filter((t) => t.status === 'voided');

  const restore = async (id: string) => {
    try {
      await transactionRepository.update(id, {
        status: 'posted',
        voidedAt: undefined,
        voidReason: undefined,
      });
      toast.success('Tiklandi');
      await reload();
    } catch (e) {
      toast.error('Xatolik');
    }
  };

  if (!workspace) {
    return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Savat</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {voided.length} ta bekor qilingan tranzaksiya
        </p>
      </div>

      {voided.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Trash2 className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-muted-foreground">Savat bo'sh</p>
            <p className="text-xs text-muted-foreground mt-1">
              Bekor qilingan tranzaksiyalar shu yerda ko'rinadi
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {voided.map((t) => (
                <div key={t.id} className="flex items-center justify-between p-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate line-through text-muted-foreground">
                      {t.description}
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                      <span>{formatDate(t.date)}</span>
                      <Badge variant="outline" className="text-[10px]">Bekor qilingan</Badge>
                      {t.voidReason && <span>· {t.voidReason}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-financial text-sm text-muted-foreground line-through">
                      {formatMoney(t.amount, t.currency, locale)}
                    </span>
                    <Button size="sm" variant="outline" onClick={() => restore(t.id)}>
                      <RotateCcw className="h-3 w-3 mr-1" /> Tiklash
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
