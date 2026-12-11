'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { toast } from 'sonner';
import { FileText, Download, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { useTransactions } from '@/hooks/use-transactions';
import { useAccounts } from '@/hooks/use-accounts';
import { useReceivables } from '@/hooks/use-receivables';
import { usePayables } from '@/hooks/use-payables';
import { formatMoney } from '@/lib/finance/money';
import { formatDate } from '@/lib/utils';
import { exportToCSV } from '@/lib/export/csv';
import { exportToPDF } from '@/lib/export/pdf';
import { exportToXLSX } from '@/lib/export/xlsx';

export default function ReportsPage() {
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { transactions } = useTransactions(workspace?.id ?? null);
  const { accounts } = useAccounts(workspace?.id ?? null);
  const { receivables } = useReceivables(workspace?.id ?? null);
  const { payables } = usePayables(workspace?.id ?? null);

  const accountMap = new Map(accounts.map((a) => [a.id, a]));
  const currency = workspace?.baseCurrency ?? 'UZS';

  const exportTransactionsCSV = () => {
    if (transactions.length === 0) { toast.error("Tranzaksiyalar yo'q"); return; }
    const rows = transactions.map((t) => ({
      Date: t.date,
      Number: t.number,
      Type: t.type,
      Account: accountMap.get(t.accountId)?.name ?? '',
      Amount: t.amount,
      Currency: t.currency,
      Description: t.description,
      Status: t.status,
    }));
    exportToCSV(`hisobpro-transactions-${Date.now()}.csv`, rows);
    toast.success('CSV yuklab olindi');
  };

  const exportTransactionsPDF = () => {
    if (transactions.length === 0) { toast.error("Tranzaksiyalar yo'q"); return; }
    const headers = ['Date', 'Number', 'Type', 'Account', 'Amount', 'Currency', 'Status'];
    const rows = transactions.map((t) => [
      formatDate(t.date),
      t.number,
      t.type,
      accountMap.get(t.accountId)?.name ?? '?',
      formatMoney(t.amount, t.currency, locale),
      t.currency,
      t.status,
    ]);
    exportToPDF(`hisobpro-transactions-${Date.now()}.pdf`, 'Transactions Report', headers, rows);
    toast.success('PDF yuklab olindi');
  };

  const exportAllXLSX = async () => {
    if (!workspace) return;
    const sheets: Record<string, { headers: string[]; rows: unknown[][] }> = {
      Transactions: {
        headers: ['Date', 'Number', 'Type', 'Account', 'Amount', 'Currency', 'Description', 'Status'],
        rows: transactions.map((t) => [
          t.date, t.number, t.type, accountMap.get(t.accountId)?.name ?? '',
          t.amount, t.currency, t.description, t.status,
        ]),
      },
      Accounts: {
        headers: ['Name', 'Type', 'Currency', 'Opening Balance', 'Opening Date', 'Active'],
        rows: accounts.map((a) => [a.name, a.type, a.currency, a.openingBalance, a.openingBalanceDate, a.active ? 'Yes' : 'No']),
      },
      Receivables: {
        headers: ['Reference', 'Description', 'Amount', 'Currency', 'Due Date', 'Status'],
        rows: receivables.map((r) => [r.referenceNumber, r.description, r.originalAmount, r.currency, r.dueDate, r.status]),
      },
      Payables: {
        headers: ['Reference', 'Description', 'Amount', 'Currency', 'Due Date', 'Status'],
        rows: payables.map((p) => [p.referenceNumber, p.description, p.originalAmount, p.currency, p.dueDate, p.status]),
      },
    };
    await exportToXLSX(`hisobpro-report-${Date.now()}.xlsx`, sheets);
    toast.success('XLSX yuklab olindi');
  };

  if (!workspace) return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Hisobotlar</h1>
        <p className="text-sm text-muted-foreground mt-1">Moliyaviy ma'lumotlarni yuklab olish</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4" /> PDF
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">Tranzaksiyalar PDF formatida</p>
            <Button size="sm" onClick={exportTransactionsPDF} disabled={transactions.length === 0}>
              <Download className="h-3 w-3 mr-1" /> Yuklash
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4" /> XLSX
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">Barcha ma'lumotlar Excel'da</p>
            <Button size="sm" onClick={exportAllXLSX} disabled={transactions.length === 0}>
              <Download className="h-3 w-3 mr-1" /> Yuklash
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="h-4 w-4" /> CSV
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">Tranzaksiyalar CSV formatida</p>
            <Button size="sm" onClick={exportTransactionsCSV} disabled={transactions.length === 0}>
              <Download className="h-3 w-3 mr-1" /> Yuklash
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Ma'lumot xulosasi</CardTitle></CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-md border p-3">
              <div className="text-xs text-muted-foreground">Tranzaksiyalar</div>
              <div className="text-lg font-semibold">{transactions.length}</div>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-xs text-muted-foreground">Hisoblar</div>
              <div className="text-lg font-semibold">{accounts.length}</div>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-xs text-muted-foreground">Debitorlar</div>
              <div className="text-lg font-semibold">{receivables.length}</div>
            </div>
            <div className="rounded-md border p-3">
              <div className="text-xs text-muted-foreground">Kreditorlar</div>
              <div className="text-lg font-semibold">{payables.length}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
