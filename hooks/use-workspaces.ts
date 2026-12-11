'use client';

import { useEffect, useState, useCallback } from 'react';
import { workspaceRepository } from '@/lib/repositories/workspace-repository';
import type { Workspace } from '@/types/domain';

export function useWorkspaces() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const list = await workspaceRepository.listAll();
      setWorkspaces(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { workspaces, loading, reload };
}
