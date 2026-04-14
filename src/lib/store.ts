'use client';

import { create } from 'zustand';
import { type Profile } from '@/types/database.types';

interface AppState {
  user: Profile | null;
  sidebarOpen: boolean;
  setUser: (user: Profile | null) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  sidebarOpen: true,
  setUser: (user) => set({ user }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}));
