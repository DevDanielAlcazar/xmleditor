import { create } from 'zustand';

type FilterState = {
  excelFile: File | null;
  zipFile: File | null;
  isProcessing: boolean;
  setExcelFile: (file: File | null) => void;
  setZipFile: (file: File | null) => void;
  setIsProcessing: (val: boolean) => void;
  clear: () => void;
};

export const useFilterStore = create<FilterState>((set) => ({
  excelFile: null,
  zipFile: null,
  isProcessing: false,
  setExcelFile: (file) => set({ excelFile: file }),
  setZipFile: (file) => set({ zipFile: file }),
  setIsProcessing: (val) => set({ isProcessing: val }),
  clear: () => set({ excelFile: null, zipFile: null, isProcessing: false }),
}));
