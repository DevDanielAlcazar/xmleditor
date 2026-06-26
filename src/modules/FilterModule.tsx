import React, { useState } from 'react';
import { useFilterStore } from '@/store/useFilterStore';
import Dropzone from '@/components/Dropzone';
import { Filter, Play, CheckCircle, Download, FileArchive, Search, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function FilterModule() {
  const {
    excelFile, zipFile, isProcessing,
    setExcelFile, setZipFile, setIsProcessing, clear
  } = useFilterStore();

  const [logs, setLogs] = useState<string[]>([]);
  const [result, setResult] = useState<{ matchedBlob: Blob, unmatchedBlob: Blob, matchedCount: number, unmatchedCount: number } | null>(null);

  const addLog = (msg: string) => setLogs(prev => [...prev, msg]);

  const handleProcess = async () => {
    if (!excelFile || !zipFile) return;
    setIsProcessing(true);
    setLogs(['Iniciando motor de filtrado inteligente...']);
    setResult(null);
    
    try {
      const XLSX = await import('xlsx');
      const JSZip = (await import('jszip')).default;

      addLog('Lectura dinámica de Excel activada...');
      const excelBuffer = await excelFile.arrayBuffer();
      const workbook = XLSX.read(excelBuffer, { type: 'array' });
      
      let excelTextContent = '';
      workbook.SheetNames.forEach(sheetName => {
        const csv = XLSX.utils.sheet_to_csv(workbook.Sheets[sheetName]);
        excelTextContent += csv + ' ';
      });

      // Regex para capturar UUIDs (formato de CFDI)
      const uuidRegex = /[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/g;
      const foundUuidsMatch = excelTextContent.match(uuidRegex) || [];
      const excelUuids = new Set(foundUuidsMatch.map(u => u.toUpperCase()));

      addLog(`Se encontraron ${excelUuids.size} UUIDs únicos en el Excel.`);

      addLog('Analizando archivo ZIP fuente...');
      const zipData = await zipFile.arrayBuffer();
      const zip = await JSZip.loadAsync(zipData);
      
      const allFiles = Object.keys(zip.files).filter(name => !zip.files[name].dir);
      addLog(`Explorando ${allFiles.length} archivos dentro del ZIP.`);

      const matchedZip = new JSZip();
      const unmatchedZip = new JSZip();

      let matchedGroups = 0;
      let unmatchedGroups = 0;

      // Agrupar archivos por su nombre base (sin extensión) para enlazar XML con PDF
      const fileGroups: Record<string, string[]> = {};
      allFiles.forEach(filename => {
        // Obtenemos el nombre del archivo sin la ruta del directorio
        const nameWithoutPath = filename.split('/').pop() || filename;
        const baseName = nameWithoutPath.substring(0, nameWithoutPath.lastIndexOf('.')) || nameWithoutPath;
        
        if (!fileGroups[baseName]) fileGroups[baseName] = [];
        fileGroups[baseName].push(filename);
      });

      addLog(`Se identificaron ${Object.keys(fileGroups).length} grupos de documentos (Ej. PDF + XML). Procesando relaciones...`);

      for (const [baseName, files] of Object.entries(fileGroups)) {
        let isMatch = false;

        // 1. Check filename first (very fast)
        const baseUuids = baseName.match(uuidRegex) || [];
        if (baseUuids.some(u => excelUuids.has(u.toUpperCase()))) {
            isMatch = true;
        }

        // 2. If no match in filename, deeply inspect XML contents
        if (!isMatch) {
          for (const filename of files) {
            if (filename.toLowerCase().endsWith('.xml')) {
              const xmlString = await zip.files[filename].async('string');
              const xmlUuids = xmlString.match(uuidRegex) || [];
              if (xmlUuids.some(u => excelUuids.has(u.toUpperCase()))) {
                isMatch = true;
                break;
              }
            }
          }
        }

        // Distribución de archivos al ZIP correspondiente
        for (const filename of files) {
          const fileData = await zip.files[filename].async('uint8array');
          if (isMatch) {
            matchedZip.file(filename, fileData);
          } else {
            unmatchedZip.file(filename, fileData);
          }
        }

        if (isMatch) {
          matchedGroups++;
        } else {
          unmatchedGroups++;
        }
      }

      addLog('Empaquetando resultados en nuevos archivos ZIP...');
      const matchedBlob = await matchedZip.generateAsync({ type: 'blob' });
      const unmatchedBlob = await unmatchedZip.generateAsync({ type: 'blob' });

      setResult({
        matchedBlob,
        unmatchedBlob,
        matchedCount: matchedGroups,
        unmatchedCount: unmatchedGroups
      });

      addLog('¡Filtrado completado con éxito!');
    } catch (error: any) {
      console.error(error);
      addLog(`❌ Error durante el proceso: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadBlob = async (blob: Blob, suffix: string) => {
    const { saveAs } = await import('file-saver');
    const originalName = zipFile?.name ? zipFile.name.replace('.zip', '') : 'documentos';
    saveAs(blob, `${originalName}_${suffix}.zip`);
  };

  const isReady = excelFile && zipFile;

  return (
    <div className="flex-1 flex flex-col max-w-5xl mx-auto w-full space-y-6 mt-4">
      
      <div className="text-center mb-6">
        <div className="w-16 h-16 mx-auto bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
          <Filter className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-bold tracking-tight mb-2">Filtrador Inteligente de Relaciones</h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
          Carga un Excel y un archivo ZIP (facturas/documentos). El motor leerá dinámicamente todo el Excel sin importar su estructura (columnas o filas) y extraerá los documentos vinculados del ZIP, devolviendo PDFs y XMLs agrupados correctamente.
        </p>
      </div>

      {!result ? (
        <AnimatePresence mode="wait">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Dropzone
                title="Libro de Excel"
                description=".xlsx, .xls o .csv (Buscaremos los UUID en todas las celdas)"
                accept=".xlsx, .xls, .csv"
                file={excelFile}
                onFileAccepted={setExcelFile}
                onClear={() => setExcelFile(null)}
              />
              <Dropzone
                title="Archivo Comprimido"
                description=".zip con XMLs y PDFs (Soporta carpetas anidadas)"
                accept=".zip"
                file={zipFile}
                onFileAccepted={setZipFile}
                onClear={() => setZipFile(null)}
              />
            </div>

            <div className="glass-panel p-6 rounded-3xl flex justify-between items-center bg-fuchsia-50/50 dark:bg-fuchsia-950/10 border border-fuchsia-100 dark:border-fuchsia-900/30">
              <div className="flex items-center gap-3">
                <Search className="w-5 h-5 text-fuchsia-600 dark:text-fuchsia-400" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Relación mediante Extracción Dinámica de UUID en metadatos
                </span>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={clear}
                  disabled={isProcessing}
                  className="px-6 py-2.5 rounded-xl font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                  Limpiar
                </button>
                <button 
                  onClick={handleProcess}
                  disabled={!isReady || isProcessing}
                  className={cn(
                    "flex items-center gap-2 px-8 py-2.5 rounded-xl font-semibold text-white transition-all shadow-lg",
                    isReady && !isProcessing 
                      ? "bg-fuchsia-600 hover:bg-fuchsia-700 shadow-fuchsia-500/25 active:scale-95" 
                      : "bg-slate-300 dark:bg-slate-700 cursor-not-allowed shadow-none"
                  )}
                >
                  {isProcessing ? (
                    <span className="flex items-center gap-2 animate-pulse">
                      Analizando...
                    </span>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>Iniciar Filtrado</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {logs.length > 0 && (
              <div className="glass-panel p-4 rounded-2xl bg-slate-900 text-slate-300 font-mono text-sm h-48 overflow-y-auto custom-scrollbar">
                <div className="flex items-center gap-2 text-slate-400 mb-2 border-b border-slate-800 pb-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>Log de Operaciones (Offline Engine)</span>
                </div>
                {logs.map((log, i) => (
                  <div key={i} className="mb-1 leading-relaxed">
                    <span className="text-fuchsia-500 mr-2">{'>'}</span> {log}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-panel p-8 rounded-3xl text-center space-y-8"
        >
          <div className="flex justify-center mb-4">
            <div className="w-24 h-24 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center shadow-inner">
              <CheckCircle className="w-12 h-12" />
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold mb-2">¡Proceso Finalizado Exitosamente!</h3>
            <p className="text-slate-500 dark:text-slate-400">
              Hemos empaquetado los resultados garantizando que si un XML hizo match, su PDF correspondiente se incluya también.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {/* Found */}
            <div className="p-6 rounded-2xl border-2 border-green-200 dark:border-green-900/50 bg-green-50 dark:bg-green-900/10 flex flex-col">
              <h4 className="text-xl font-bold text-green-700 dark:text-green-400 mb-2">Documentos Encontrados</h4>
              <p className="text-3xl font-black text-green-600 dark:text-green-500 mb-2">{result.matchedCount}</p>
              <p className="text-sm text-green-700/70 dark:text-green-400/70 mb-6 flex-1">
                Grupos de archivos (XML/PDF) cuya información coincidió con algún dato del Excel.
              </p>
              <button 
                onClick={() => downloadBlob(result.matchedBlob, 'ENCONTRADOS')}
                className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold transition-all shadow-lg shadow-green-500/30"
              >
                <Download className="w-5 h-5" />
                Descargar Encontrados
              </button>
            </div>

            {/* Not Found */}
            <div className="p-6 rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 flex flex-col">
              <h4 className="text-xl font-bold text-slate-700 dark:text-slate-300 mb-2">Resto (Omitidos)</h4>
              <p className="text-3xl font-black text-slate-600 dark:text-slate-400 mb-2">{result.unmatchedCount}</p>
              <p className="text-sm text-slate-500 mb-6 flex-1">
                Documentos presentes en el ZIP original que no tienen ninguna relación con el Excel proporcionado.
              </p>
              <button 
                onClick={() => downloadBlob(result.unmatchedBlob, 'OMITIDOS')}
                className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white py-3 rounded-xl font-semibold transition-all shadow-lg"
              >
                <FileArchive className="w-5 h-5" />
                Descargar Omitidos
              </button>
            </div>
          </div>

          <div className="pt-6">
            <button 
              onClick={() => {
                setResult(null);
                setLogs([]);
              }}
              className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-medium underline underline-offset-4 transition-colors"
            >
              Volver y procesar otro lote
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
