'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { motion, type Variants } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { useTransactions } from '@/hooks/use-transactions';
import { formatMoney } from '@/lib/finance/money';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const pageVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_OUT } },
};

const chartVariants: Variants = {
  hidden: { opacity: 0, scale: 0.98 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.4, delay: 0.1, ease: EASE_OUT } },
};

export default function AnalyticsPage() {
  const locale = useLocale();
  const { workspace } = useActiveWorkspace();
  const { transactions } = useTransactions(workspace?.id ?? null);

  const currency = workspace?.baseCurrency ?? 'UZS';

  const monthlyData = React.useMemo(() => {
    const byMonth: Record<string, { income: number; expense: number }> = {};
    for (const t of transactions) {
      if (t.status !== 'posted') continue;
      const key = t.date.slice(0, 7);
      if (!byMonth[key]) byMonth[key] = { income: 0, expense: 0 };
      if (t.type === 'income') byMonth[key].income += Number(t.amount);
      if (t.type === 'expense') byMonth[key].expense += Number(t.amount);
    }
    return Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([month, v]) => ({
        month: new Date(month + '-01').toLocaleDateString(
          locale === 'uz' ? 'uz-UZ' : locale === 'ru' ? 'ru-RU' : 'en-US',
          { month: 'short', year: '2-digit' }
        ),
        income: v.income,
        expense: v.expense,
      }));
  }, [transactions, locale]);

  if (!workspace) {
    return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={pageVariants}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-semibold">Statistika</h1>
        <p className="text-sm text-muted-foreground mt-1">Daromad va xarajat tahlili</p>
      </div>

      <motion.div initial="hidden" animate="visible" variants={chartVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Oylik daromad va xarajat</CardTitle>
          </CardHeader>
          <CardContent>
            {monthlyData.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-8">Ma'lumot yo'q</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} tickFormatter={(v) => Number(v).toLocaleString()} />
                  <Tooltip
                    formatter={(value) => {
                      const num = typeof value === 'number' ? value : Number(value ?? 0);
                      return formatMoney(String(num), currency, locale);
                    }}
                  />
                  <Legend />
                  <Bar dataKey="income" fill="#10B981" name="Daromad" animationDuration={800} />
                  <Bar dataKey="expense" fill="#EF4444" name="Xarajat" animationDuration={800} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
