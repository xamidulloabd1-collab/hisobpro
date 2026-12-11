'use client';

import { useEffect, useState, useCallback } from 'react';
import { getDB } from '@/lib/storage/db';
import type { FinancialCategory, CategoryType } from '@/types/domain';

export function useCategories(workspaceId: string | null, type?: CategoryType) {
  const [categories, setCategories] = useState<FinancialCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!workspaceId) { setCategories([]); setLoading(false); return; }
    setLoading(true);
    try {
      let rows = await getDB().categories.where('workspaceId').equals(workspaceId).toArray();
      if (type) rows = rows.filter((c) => c.type === type);
      rows.sort((a, b) => a.order - b.order);
      setCategories(rows);
    } finally { setLoading(false); }
  }, [workspaceId, type]);

  useEffect(() => { reload(); }, [reload]);
  return { categories, loading, reload };
}
