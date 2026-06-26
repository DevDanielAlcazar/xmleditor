import React, { useCallback, useState } from 'react';
import { UploadCloud, File as FileIcon, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DropzoneProps {
  onFileAccepted: (file: File) => void;
  accept?: string;
  title?: string;
  description?: string;
  file?: File | null;
  onClear?: () => void;
}

export default function Dropzone({ 
  onFileAccepted, 
  accept, 
  title = "Drop file here", 
  description = "or click to browse",
  file,
  onClear
}: DropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileAccepted(e.dataTransfer.files[0]);
    }
  }, [onFileAccepted]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      onFileAccepted(e.target.files[0]);
    }
  }, [onFileAccepted]);

  if (file) {
    return (
      <div className="glass-panel p-6 rounded-2xl flex items-center justify-between border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400">
            <FileIcon className="w-6 h-6" />
          </div>
          <div>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{file.name}</p>
            <p className="text-sm text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
        </div>
        {onClear && (
          <button 
            onClick={onClear}
            className="p-2 hover:bg-emerald-500/20 rounded-full text-emerald-700 dark:text-emerald-400 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      className={cn(
        "relative flex flex-col items-center justify-center p-12 text-center rounded-3xl border-2 border-dashed transition-all duration-300",
        isDragActive 
          ? "border-blue-500 bg-blue-50/50 dark:bg-blue-900/10 scale-[1.02]" 
          : "border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 glass-panel"
      )}
    >
      <input
        type="file"
        accept={accept}
        onChange={handleChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      <div className={cn(
        "p-4 rounded-2xl mb-4 transition-colors",
        isDragActive ? "bg-blue-500/10 text-blue-500" : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500"
      )}>
        <UploadCloud className="w-10 h-10" />
      </div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-slate-500 dark:text-slate-400 max-w-sm">{description}</p>
    </div>
  );
}
