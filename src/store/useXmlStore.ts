import { create } from 'zustand';
import { XMLParser, XMLBuilder } from 'fast-xml-parser';
import { deepSet, deepDelete } from '@/lib/objectUtils';

type XmlState = {
  originalXml: string | null;
  parsedData: any | null;
  fileName: string | null;
  loadXml: (xmlString: string, name: string) => void;
  updateData: (newData: any) => void;
  updateNode: (path: (string | number)[], value: any) => void;
  deleteNode: (path: (string | number)[]) => void;
  clearXml: () => void;
  exportXml: () => string;
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  allowBooleanAttributes: true,
  parseTagValue: false, // Keep as string to avoid precision loss on large numbers/CFDI values
  ignoreDeclaration: false,
});

const builder = new XMLBuilder({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  format: true,
  suppressEmptyNode: true,
});

export const useXmlStore = create<XmlState>((set, get) => ({
  originalXml: null,
  parsedData: null,
  fileName: null,
  loadXml: (xmlString, name) => {
    try {
      const parsed = parser.parse(xmlString);
      set({ originalXml: xmlString, parsedData: parsed, fileName: name });
    } catch (e) {
      console.error("Failed to parse XML", e);
    }
  },
  updateData: (newData) => {
    set({ parsedData: newData });
  },
  updateNode: (path, value) => {
    const { parsedData } = get();
    if (!parsedData) return;
    const newData = deepSet(parsedData, path, value);
    set({ parsedData: newData });
  },
  deleteNode: (path) => {
    const { parsedData } = get();
    if (!parsedData) return;
    const newData = deepDelete(parsedData, path);
    set({ parsedData: newData });
  },
  clearXml: () => set({ originalXml: null, parsedData: null, fileName: null }),
  exportXml: () => {
    const { parsedData } = get();
    if (!parsedData) return '';
    try {
      return builder.build(parsedData);
    } catch (e) {
      console.error("Failed to build XML", e);
      return '';
    }
  },
}));
