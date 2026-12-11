'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/stores/app-store';
import { workspaceRepository } from '@/lib/repositories/workspace-repository';
import type { Workspace } from '@/types/domain';

export function useActiveWorkspace() {
  const { settings, setActiveWorkspace } = useAppStore();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        if (!settings.activeWorkspaceId) {
          const all = await workspaceRepository.listAll();
          const first = all.find((w) => !w.archived);
          if (first && !cancelled) {
            setActiveWorkspace(first.id);
            setWorkspace(first);
          } else if (!cancelled) {
            setWorkspace(null);
          }
        } else {
          const ws = await workspaceRepository.getById(settings.activeWorkspaceId);
          if (!cancelled) setWorkspace(ws ?? null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [settings.activeWorkspaceId, setActiveWorkspace]);

  return { workspace, loading };
}
