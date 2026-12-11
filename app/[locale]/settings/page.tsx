'use client';

import * as React from 'react';
import { useLocale } from 'next-intl';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';
import { Download, Upload, Trash2, Globe, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useAppStore } from '@/stores/app-store';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { getDB } from '@/lib/storage/db';
import { workspaceRepository } from '@/lib/repositories/workspace-repository';

export default function SettingsPage() {
  const locale = useLocale();
  const { settings, setLanguage } = useAppStore();
  const { theme, setTheme } = useTheme();
  const { workspace } = useActiveWorkspace();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const changeLocale = (newLocale: string) => {
    setLanguage(newLocale as 'uz' | 'ru' | 'en');
    const seg = window.location.pathname.split('/');
    seg[1] = newLocale;
    window.location.href = seg.join('/');
  };

  const exportBackup = async () => {
    if (!workspace) return;
    const db = getDB();
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      workspace,
      accounts: await db.accounts.where('workspaceId').equals(workspace.id).toArray(),
      categories: await db.categories.where('workspaceId').equals(workspace.id).toArray(),
      transactions: await db.transactions.where('workspaceId').equals(workspace.id).toArray(),
      transfers: await db.transfers.where('workspaceId').equals(workspace.id).toArray(),
      receivables: await db.receivables.where('workspaceId').equals(workspace.id).toArray(),
      payables: await db.payables.where('workspaceId').equals(workspace.id).toArray(),
      settlements: await db.settlements.where('workspaceId').equals(workspace.id).toArray(),
      budgets: await db.budgets.where('workspaceId').equals(workspace.id).toArray(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hisobpro-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Zaxira yuklab olindi');
  };

  const deleteWorkspace = async () => {
    if (!workspace) return;
    if (!confirm(`"${workspace.name}" ni butunlay o'chirmoqchimisiz?`)) return;
    await workspaceRepository.delete(workspace.id);
    toast.success("Ish maydoni o'chirildi");
    window.location.href = `/${locale}/dashboard`;
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold">Sozlamalar</h1>
        <p className="text-sm text-muted-foreground mt-1">Til, tema va ma'lumotlar boshqaruvi</p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Globe className="h-4 w-4" /> Til</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <Button variant={locale === 'uz' ? 'default' : 'outline'} onClick={() => changeLocale('uz')}>O'zbekcha</Button>
            <Button variant={locale === 'ru' ? 'default' : 'outline'} onClick={() => changeLocale('ru')}>Русский</Button>
            <Button variant={locale === 'en' ? 'default' : 'outline'} onClick={() => changeLocale('en')}>English</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Palette className="h-4 w-4" /> Tema</CardTitle></CardHeader>
        <CardContent>
          {mounted && (
            <Select value={theme} onValueChange={(v) => v && setTheme(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Yorug'</SelectItem>
                <SelectItem value="dark">Qorong'i</SelectItem>
                <SelectItem value="system">Tizim</SelectItem>
              </SelectContent>
            </Select>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Ma'lumotlar</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" onClick={exportBackup} disabled={!workspace}>
            <Download className="h-4 w-4 mr-2" /> JSON zaxira yuklab olish
          </Button>
          {workspace && (
            <Button variant="destructive" onClick={deleteWorkspace}>
              <Trash2 className="h-4 w-4 mr-2" /> Ish maydonini o'chirish
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
