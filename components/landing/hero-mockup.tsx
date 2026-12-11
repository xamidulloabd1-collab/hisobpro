'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Wallet, ArrowUpRight } from 'lucide-react';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroMockup() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateX: 10 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.8, delay: 0.4, ease: EASE_OUT }}
      className="relative mx-auto mt-16 max-w-5xl px-4"
      style={{ perspective: 1000 }}
    >
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-primary/20 to-transparent blur-3xl" />
      <div className="rounded-xl border bg-card shadow-2xl overflow-hidden">
        {/* Browser bar */}
        <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-2.5">
          <div className="flex gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <div className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
            <div className="h-2.5 w-2.5 rounded-full bg-green-400" />
          </div>
          <div className="ml-4 flex-1 rounded bg-background px-3 py-1 text-[10px] text-muted-foreground">
            hisobpro.app/dashboard
          </div>
        </div>

        {/* Dashboard mockup */}
        <div className="p-6 bg-background">
          <div className="grid gap-4 sm:grid-cols-4">
            <MockMetric icon={Wallet} label="Balans" value="65,000,000" tone="primary" delay={0.6} />
            <MockMetric icon={TrendingUp} label="Daromad" value="5,000,000" tone="income" delay={0.7} />
            <MockMetric icon={TrendingDown} label="Xarajat" value="2,000,000" tone="expense" delay={0.8} />
            <MockMetric icon={ArrowUpRight} label="Natija" value="3,000,000" tone="info" delay={0.9} />
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1 }}
            className="mt-6 rounded-lg border bg-card p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-medium">So'nggi tranzaksiyalar</div>
              <div className="text-xs text-muted-foreground">Bugun</div>
            </div>
            <div className="space-y-2">
              {[
                { icon: TrendingUp, label: 'Loyiha to\'lovi', amount: '+ 5,000,000', tone: 'text-income', bg: 'bg-income/10' },
                { icon: TrendingDown, label: 'Ofis ijarasi', amount: '− 2,000,000', tone: 'text-expense', bg: 'bg-expense/10' },
                { icon: TrendingUp, label: 'Konsalting', amount: '+ 3,500,000', tone: 'text-income', bg: 'bg-income/10' },
              ].map((row, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.1 + i * 0.1 }}
                  className="flex items-center justify-between py-1.5"
                >
                  <div className="flex items-center gap-2">
                    <div className={`h-7 w-7 rounded-full flex items-center justify-center ${row.bg} ${row.tone}`}>
                      <row.icon className="h-3.5 w-3.5" />
                    </div>
                    <span className="text-xs font-medium">{row.label}</span>
                  </div>
                  <span className={`text-xs font-financial font-medium ${row.tone}`}>{row.amount}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

function MockMetric({
  icon: Icon, label, value, tone, delay,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string; value: string;
  tone: 'primary' | 'income' | 'expense' | 'info';
  delay: number;
}) {
  const toneClass = {
    primary: 'bg-primary/10 text-primary',
    income: 'bg-income/10 text-income',
    expense: 'bg-expense/10 text-expense',
    info: 'bg-info/10 text-info',
  }[tone];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="rounded-lg border bg-card p-3"
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] text-muted-foreground">{label}</span>
        <div className={`h-6 w-6 rounded flex items-center justify-center ${toneClass}`}>
          <Icon className="h-3 w-3" />
        </div>
      </div>
      <div className="text-sm font-semibold font-financial">{value}</div>
    </motion.div>
  );
}
