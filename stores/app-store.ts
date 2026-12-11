'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AppSettings } from '@/types/domain';

interface AppState {
  settings: AppSettings;
  setLanguage: (lang: AppSettings['language']) => void;
  setTheme: (theme: AppSettings['theme']) => void;
  toggleSidebar: () => void;
  setActiveWorkspace: (id: string | null) => void;
  setDateFormat: (fmt: AppSettings['dateFormat']) => void;
  setNumberFormat: (fmt: AppSettings['numberFormat']) => void;
}

const defaults: AppSettings = {
  language: 'uz',
  theme: 'system',
  sidebarCollapsed: false,
  activeWorkspaceId: null,
  dateFormat: 'dd.MM.yyyy',
  numberFormat: 'space',
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      settings: defaults,
      setLanguage: (language) =>
        set((s) => ({ settings: { ...s.settings, language } })),
      setTheme: (theme) =>
        set((s) => ({ settings: { ...s.settings, theme } })),
      toggleSidebar: () =>
        set((s) => ({
          settings: {
            ...s.settings,
            sidebarCollapsed: !s.settings.sidebarCollapsed,
          },
        })),
      setActiveWorkspace: (activeWorkspaceId) =>
        set((s) => ({ settings: { ...s.settings, activeWorkspaceId } })),
      setDateFormat: (dateFormat) =>
        set((s) => ({ settings: { ...s.settings, dateFormat } })),
      setNumberFormat: (numberFormat) =>
        set((s) => ({ settings: { ...s.settings, numberFormat } })),
    }),
    {
      name: 'hisobpro-app',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ settings: s.settings }),
    }
  )
);
