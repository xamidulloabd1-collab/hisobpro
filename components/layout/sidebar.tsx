'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, ArrowLeftRight, TrendingUp, TrendingDown,
  Wallet, ArrowRightLeft, Tags, Users, UserCheck,
  Target, Repeat, Calendar, Activity, BarChart3,
  FileText, Settings, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/stores/app-store';

interface NavItem {
  href: string;
  labelKey: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY: NavItem[] = [
  { href: '/dashboard', labelKey: 'dashboard', icon: LayoutDashboard },
  { href: '/transactions', labelKey: 'transactions', icon: ArrowLeftRight },
  { href: '/income', labelKey: 'income', icon: TrendingUp },
  { href: '/expenses', labelKey: 'expenses', icon: TrendingDown },
  { href: '/accounts', labelKey: 'accounts', icon: Wallet },
  { href: '/transfers', labelKey: 'transfers', icon: ArrowRightLeft },
  { href: '/categories', labelKey: 'categories', icon: Tags },
  { href: '/receivables', labelKey: 'receivables', icon: Users },
  { href: '/payables', labelKey: 'payables', icon: UserCheck },
  { href: '/budgets', labelKey: 'budgets', icon: Target },
  { href: '/recurring', labelKey: 'recurring', icon: Repeat },
  { href: '/calendar', labelKey: 'calendar', icon: Calendar },
  { href: '/cash-flow', labelKey: 'cashFlow', icon: Activity },
  { href: '/profit-loss', labelKey: 'profitLoss', icon: FileText },
  { href: '/analytics', labelKey: 'analytics', icon: BarChart3 },
  { href: '/reports', labelKey: 'reports', icon: FileText },
];

const FOOTER: NavItem[] = [
  { href: '/settings', labelKey: 'settings', icon: Settings },
];

export function Sidebar() {
  const t = useTranslations('nav');
  const locale = useLocale();
  const pathname = usePathname();
  const { settings, toggleSidebar } = useAppStore();
  const collapsed = settings.sidebarCollapsed;

  const renderItem = (item: NavItem) => {
    const fullHref = `/${locale}${item.href}`;
    const active = pathname === fullHref || pathname?.startsWith(fullHref + '/');
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={fullHref}
        className={cn(
          'group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
          active
            ? 'text-primary font-medium'
            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
          collapsed && 'justify-center px-2'
        )}
        title={t(item.labelKey)}
      >
        <AnimatePresence>
          {active && (
            <motion.div
              layoutId="sidebar-active"
              className="absolute inset-0 rounded-md bg-primary/10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
          )}
        </AnimatePresence>
        <Icon className="h-4 w-4 shrink-0 relative z-10" />
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.span
              key="label"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.15 }}
              className="truncate relative z-10"
            >
              {t(item.labelKey)}
            </motion.span>
          )}
        </AnimatePresence>
      </Link>
    );
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 56 : 240 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="hidden md:flex flex-col border-r bg-card overflow-hidden"
    >
      <div className="flex h-14 items-center justify-between border-b px-3">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              key="logo"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
            >
              <Link href={`/${locale}/dashboard`} className="flex items-center gap-2 font-semibold">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground text-xs font-bold">
                  HP
                </div>
                <span>HisobPro</span>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={toggleSidebar}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-1">
        {PRIMARY.map(renderItem)}
      </nav>
      <div className="border-t px-2 py-3">{FOOTER.map(renderItem)}</div>
    </motion.aside>
  );
}
