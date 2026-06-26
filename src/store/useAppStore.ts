import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type AppState = {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activeModule: 'xml' | 'splitter' | 'filter';
  setActiveModule: (module: 'xml' | 'splitter' | 'filter') => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'dark', // default to dark mode for a pro feel
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      activeModule: 'xml',
      setActiveModule: (module) => set({ activeModule: module }),
    }),
    {
      name: 'glouu-app-storage',
    }
  )
);
