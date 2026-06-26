import { create } from 'zustand';

export type SplitStrategy = 'byCount' | 'byParts';

type SplitterState = {
  excelFile: File | null;
  zipFile: File | null;
  strategy: SplitStrategy;
  splitValue: number;
  isProcessing: boolean;
  setExcelFile: (file: File | null) => void;
  setZipFile: (file: File | null) => void;
  setStrategy: (strategy: SplitStrategy) => void;
  setSplitValue: (val: number) => void;
  setIsProcessing: (val: boolean) => void;
  clear: () => void;
};

export const useSplitterStore = create<SplitterState>((set) => ({
  excelFile: null,
  zipFile: null,
  strategy: 'byCount',
  splitValue: 50, // default 50 invoices per part
  isProcessing: false,
  setExcelFile: (file) => set({ excelFile: file }),
  setZipFile: (file) => set({ zipFile: file }),
  setStrategy: (strategy) => set({ strategy }),
  setSplitValue: (val) => set({ splitValue: val }),
  setIsProcessing: (val) => set({ isProcessing: val }),
  clear: () => set({ excelFile: null, zipFile: null, isProcessing: false }),
}));
