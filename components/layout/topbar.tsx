'use client';

import * as React from 'react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { useTheme } from 'next-themes';
import { Menu, Moon, Sun, Globe, User } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

export function Topbar({ onOpenMobile }: { onOpenMobile?: () => void }) {
  const locale = useLocale();
  const { theme, setTheme } = useTheme();
  const { setLanguage } = useAppStore();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const changeLocale = (newLocale: string) => {
    setLanguage(newLocale as 'uz' | 'ru' | 'en');
    const seg = window.location.pathname.split('/');
    seg[1] = newLocale;
    window.location.href = seg.join('/');
  };

  return (
    <header className="flex h-14 items-center justify-between border-b bg-card px-4">
      <div className="flex items-center gap-2 md:hidden">
        <button onClick={onOpenMobile} className="rounded-md p-2 text-muted-foreground hover:bg-accent" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
        <Link href={`/${locale}/dashboard`} className="font-semibold">HisobPro</Link>
      </div>
      <div className="hidden md:block" />
      <div className="flex items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Language"><Globe className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Language</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => changeLocale('uz')} disabled={locale === 'uz'}>O'zbekcha</DropdownMenuItem>
            <DropdownMenuItem onClick={() => changeLocale('ru')} disabled={locale === 'ru'}>Русский</DropdownMenuItem>
            <DropdownMenuItem onClick={() => changeLocale('en')} disabled={locale === 'en'}>English</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          {mounted && theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        <Button variant="ghost" size="icon" aria-label="Profile"><User className="h-4 w-4" /></Button>
      </div>
    </header>
  );
}
