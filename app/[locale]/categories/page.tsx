'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Plus, Tags } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { useCategories } from '@/hooks/use-categories';
import { getDB } from '@/lib/storage/db';
import { generateId, nowIso } from '@/lib/utils/ids';
import type { CategoryType } from '@/types/domain';

export default function CategoriesPage() {
  const { workspace } = useActiveWorkspace();
  const [typeFilter, setTypeFilter] = React.useState<CategoryType | 'all'>('all');
  const { categories, reload } = useCategories(
    workspace?.id ?? null,
    typeFilter === 'all' ? undefined : typeFilter
  );

  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState('');
  const [type, setType] = React.useState<CategoryType>('expense');
  const [submitting, setSubmitting] = React.useState(false);

  const handleCreate = async () => {
    if (!workspace || !name.trim()) { toast.error('Nom kiriting'); return; }
    setSubmitting(true);
    try {
      const now = nowIso();
      await getDB().categories.add({
        id: generateId('cat'),
        workspaceId: workspace.id,
        name: name.trim(),
        type,
        color: type === 'income' ? '#10B981' : '#EF4444',
        active: true,
        order: categories.length,
        createdAt: now,
        updatedAt: now,
      });
      toast.success('Kategoriya yaratildi');
      setOpen(false);
      setName('');
      await reload();
    } catch (e) {
      console.error(e);
      toast.error('Xatolik');
    } finally { setSubmitting(false); }
  };

  if (!workspace) return <div className="py-12 text-center text-muted-foreground">Ish maydoni yo'q</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Kategoriyalar</h1>
          <p className="text-sm text-muted-foreground mt-1">{categories.length} ta kategoriya</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" /> Yangi kategoriya</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Yangi kategoriya</DialogTitle></DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Nom *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Marketing" />
              </div>
              <div className="space-y-2">
                <Label>Turi</Label>
                <Select value={type} onValueChange={(v) => { if (v) setType(v as CategoryType); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="income">Daromad</SelectItem>
                    <SelectItem value="expense">Xarajat</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>Bekor</Button>
              <Button onClick={handleCreate} disabled={submitting}>
                {submitting ? 'Yaratilmoqda...' : 'Yaratish'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-2">
        <Button variant={typeFilter === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setTypeFilter('all')}>Barchasi</Button>
        <Button variant={typeFilter === 'income' ? 'default' : 'outline'} size="sm" onClick={() => setTypeFilter('income')}>Daromad</Button>
        <Button variant={typeFilter === 'expense' ? 'default' : 'outline'} size="sm" onClick={() => setTypeFilter('expense')}>Xarajat</Button>
      </div>

      {categories.length === 0 ? (
        <Card><CardContent className="py-12 text-center">
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Tags className="h-6 w-6" />
          </div>
          <p className="text-muted-foreground">Hali kategoriyalar yo'q</p>
        </CardContent></Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Card key={c.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                  <span className="text-sm font-medium">{c.name}</span>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  {c.type === 'income' ? 'Daromad' : 'Xarajat'}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
