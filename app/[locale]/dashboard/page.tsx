'use client';

import * as React from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { motion, type Variants } from 'framer-motion';
import {
  Wallet, TrendingUp, TrendingDown, Scale, Users, UserCheck,
  Plus, ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { useDashboardMetrics } from '@/hooks/use-dashboard-metrics';
import { useTransactions } from '@/hooks/use-transactions';
import { formatMoney } from '@/lib/finance/money';
import { formatDate } from '@/lib/utils';

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function DashboardPage() {
  const t = useTranslations('dashboard');
  const locale = useLocale();
  const router = useRouter();
  const { workspace, loading: wsLoading } = useActiveWorkspace();
  const { transactions } = useTransactions(workspace?.id ?? null);
  const { metrics, loading: metricsLoading } = useDashboardMetrics(workspace?.id ?? null, 'month');

  if (wsLoading) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        >
          Yuklanmoqda...
        </motion.div>
      </div>
    );
  }

  if (!workspace) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-2xl py-16 text-center"
      >
        <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Wallet className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-semibold mb-2">Ish maydoni yo'q</h1>
        <p className="text-muted-foreground mb-6">Boshlash uchun birinchi ish maydoningizni yarating</p>
        <Button onClick={() => router.push(`/${locale}/onboarding`)} size="lg">
          <Plus className="h-4 w-4 mr-2" /> Ish maydoni yaratish
        </Button>
      </motion.div>
    );
  }

  const currency = metrics?.currency ?? workspace.baseCurrency;
  const recent = transactions.slice(0, 5);

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.div variants={item} className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{workspace.businessName}</h1>
          <p className="text-sm text-muted-foreground mt-1">{workspace.name}</p>
        </div>
        <Button asChild>
          <Link href={`/${locale}/transactions/new`}>
            <Plus className="h-4 w-4 mr-2" /> Yangi tranzaksiya
          </Link>
        </Button>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label={t('totalBalance')}
          value={metrics ? formatMoney(metrics.totalBalance, currency, locale) : '—'}
          icon={Wallet}
          loading={metricsLoading}
          tone="primary"
        />
        <MetricCard
          label={t('totalIncome')}
          value={metrics ? formatMoney(metrics.totalIncome, currency, locale) : '—'}
          icon={TrendingUp}
          loading={metricsLoading}
          tone="income"
        />
        <MetricCard
          label={t('totalExpenses')}
          value={metrics ? formatMoney(metrics.totalExpenses, currency, locale) : '—'}
          icon={TrendingDown}
          loading={metricsLoading}
          tone="expense"
        />
        <MetricCard
          label="Sof natija (cash)"
          value={metrics ? formatMoney(metrics.cashBasis, currency, locale) : '—'}
          icon={Scale}
          loading={metricsLoading}
          tone="info"
        />
      </div>

      <motion.div variants={item} className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4 text-info" /> {t('receivables')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold font-financial">
              {metrics ? formatMoney(metrics.outstandingReceivables, currency, locale) : '—'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-warning" /> {t('payables')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold font-financial">
              {metrics ? formatMoney(metrics.outstandingPayables, currency, locale) : '—'}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center justify-between">
              <span>{t('accountBalances')}</span>
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/${locale}/accounts`}>
                  Barchasi <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {metrics && metrics.accountBalances.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                Hali hisoblar yo'q.{' '}
                <Link href={`/${locale}/onboarding`} className="text-primary underline">
                  Hisob yarating
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {metrics?.accountBalances.map(({ account, balance }, i) => (
                  <motion.div
                    key={account.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.05 }}
                    className="flex items-center justify-between rounded-md border p-3"
                  >
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full" style={{ background: account.color }} />
                      <span className="text-sm font-medium">{account.name}</span>
                      <Badge variant="secondary" className="text-xs">{account.type}</Badge>
                    </div>
                    <span className="font-financial text-sm font-medium">
                      {formatMoney(balance, account.currency, locale)}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center justify-between">
              <span>{t('recentTransactions')}</span>
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/${locale}/transactions`}>
                  Barchasi <ArrowRight className="h-3 w-3 ml-1" />
                </Link>
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                Hali tranzaksiyalar yo'q.
              </div>
            ) : (
              <div className="space-y-1">
                {recent.map((tr, i) => (
                  <motion.div
                    key={tr.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.05 }}
                    className="flex items-center justify-between rounded-md p-2 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center ${
                        tr.type === 'income' ? 'bg-income/10 text-income' : 'bg-expense/10 text-expense'
                      }`}>
                        {tr.type === 'income' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{tr.description}</div>
                        <div className="text-xs text-muted-foreground">{formatDate(tr.date)}</div>
                      </div>
                    </div>
                    <div className={`font-financial text-sm font-medium ${tr.type === 'income' ? 'text-income' : 'text-expense'}`}>
                      {tr.type === 'income' ? '+' : '−'} {formatMoney(tr.amount, tr.currency, locale)}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

function MetricCard({
  label, value, icon: Icon, loading, tone,
}: {
  label: string; value: string; icon: React.ComponentType<{ className?: string }>;
  loading: boolean; tone: 'primary' | 'income' | 'expense' | 'info';
}) {
  const toneClass = {
    primary: 'bg-primary/10 text-primary',
    income: 'bg-income/10 text-income',
    expense: 'bg-expense/10 text-expense',
    info: 'bg-info/10 text-info',
  }[tone];

  return (
    <motion.div
      variants={item}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
    >
      <Card>
        <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
          <div className={`h-8 w-8 rounded-md flex items-center justify-center ${toneClass}`}>
            <Icon className="h-4 w-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-xl font-semibold font-financial">
            {loading ? <span className="text-muted-foreground">Yuklanmoqda...</span> : value}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
