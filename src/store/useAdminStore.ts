import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type AdminState = {
  globalMessage: string;
  setGlobalMessage: (msg: string) => void;
};

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      globalMessage: '',
      setGlobalMessage: (msg) => set({ globalMessage: msg }),
    }),
    {
      name: 'glouu-admin-storage',
    }
  )
);
