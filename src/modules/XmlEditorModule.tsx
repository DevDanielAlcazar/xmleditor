import React, { useState, useEffect } from 'react';
import { useXmlStore } from '@/store/useXmlStore';
import Dropzone from '@/components/Dropzone';
import { FileJson, Download, ChevronRight, Activity, CheckCircle, Search, RefreshCw, Edit3, Trash2, PlusCircle, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { saveAs } from 'file-saver';
import { deepGet } from '@/lib/objectUtils';

export default function XmlEditorModule() {
  const { parsedData, fileName, loadXml, clearXml, exportXml, updateNode, deleteNode } = useXmlStore();
  const [activeTab, setActiveTab] = useState<'editor' | 'diff'>('editor');
  
  const [selectedPath, setSelectedPath] = useState<(string | number)[] | null>(null);
  const [editValue, setEditValue] = useState('');
  const [newChildKey, setNewChildKey] = useState('');
  const [newChildValue, setNewChildValue] = useState('');
  const [collapseVersion, setCollapseVersion] = useState(0);

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        loadXml(content, file.name);
      }
    };
    reader.readAsText(file);
  };

  const handleExport = () => {
    const xml = exportXml();
    if (!xml || !fileName) return;
    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
    saveAs(blob, `test_${fileName}`);
  };

  const handleSelectNode = (path: (string | number)[]) => {
    setSelectedPath(path);
    const val = deepGet(parsedData, path);
    if (typeof val === 'string' || typeof val === 'number') {
      setEditValue(String(val));
    } else {
      setEditValue('');
    }
    setNewChildKey('');
    setNewChildValue('');
  };

  const applyEdit = () => {
    if (!selectedPath) return;
    updateNode(selectedPath, editValue);
  };

  const applyDelete = () => {
    if (!selectedPath) return;
    deleteNode(selectedPath);
    setSelectedPath(null);
  };

  const applyAddChild = () => {
    if (!selectedPath || !newChildKey) return;
    const currentVal = deepGet(parsedData, selectedPath);
    if (typeof currentVal === 'object' && currentVal !== null) {
      updateNode([...selectedPath, newChildKey], newChildValue || {});
      setNewChildKey('');
      setNewChildValue('');
    }
  };

  const renderSmartSuggestions = () => {
    if (!selectedPath) return null;
    const key = String(selectedPath[selectedPath.length - 1]);
    const isAmount = ['@_Importe', '@_ValorUnitario', '@_Base', '@_Total', '@_SubTotal'].includes(key);

    const suggestions = [];

    if (isAmount && /[\$,]/.test(editValue)) {
      suggestions.push({
        type: 'warning',
        title: 'Formato de Moneda Inválido',
        desc: 'Los CFDI requieren montos numéricos sin símbolos de moneda ni comas.',
        actionText: 'Limpiar Formato',
        action: () => setEditValue(editValue.replace(/[\$,]/g, ''))
      });
    }
    
    if (isAmount && editValue !== String(deepGet(parsedData, selectedPath))) {
        suggestions.push({
            type: 'info',
            title: 'Recálculo Sugerido',
            desc: 'Has modificado un importe. Revisa que los impuestos y totales del CFDI cuadren con este nuevo valor.',
        });
    }

    if (isSelectedObject && newChildKey.length > 2) {
      if (!newChildKey.startsWith('@_') && !newChildKey.startsWith('cfdi:')) {
        suggestions.push({
          type: 'warning',
          title: 'Convención de Nombres CFDI',
          desc: 'Los atributos deben iniciar con "@_" y los nodos CFDI con "cfdi:".',
          actionText: 'Hacer Atributo (@_)',
          action: () => setNewChildKey('@_' + newChildKey)
        });
      }
    }

    if (suggestions.length === 0) return null;

    return (
      <div className="mt-6 space-y-3">
        <h4 className="text-sm font-semibold uppercase tracking-wider opacity-60">Sugerencias del Asistente</h4>
        {suggestions.map((sug, i) => (
          <div key={i} className={cn("p-3 rounded-xl border flex flex-col space-y-2", 
            sug.type === 'warning' ? "border-orange-200 dark:border-orange-900/30 bg-orange-50 dark:bg-orange-900/10" : "border-blue-200 dark:border-blue-900/30 bg-blue-50 dark:bg-blue-900/10"
          )}>
            <div className="flex items-start space-x-3">
              <AlertTriangle className={cn("w-5 h-5 mt-0.5 flex-shrink-0", sug.type === 'warning' ? "text-orange-500" : "text-blue-500")} />
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{sug.title}</p>
                <p className={cn("text-xs mt-1", sug.type === 'warning' ? "text-orange-600 dark:text-orange-400" : "text-blue-600 dark:text-blue-400")}>{sug.desc}</p>
              </div>
            </div>
            {sug.action && (
              <div className="pl-8">
                <button onClick={sug.action} className={cn("text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors",
                  sug.type === 'warning' ? "bg-orange-200 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300 hover:bg-orange-300 dark:hover:bg-orange-900" : "bg-blue-200 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 hover:bg-blue-300 dark:hover:bg-blue-900"
                )}>
                  {sug.actionText}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  if (!parsedData) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="max-w-2xl w-full">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
              <FileJson className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight mb-3">Editor y Testing de XML</h2>
            <p className="text-slate-500 dark:text-slate-400 text-lg">Carga un XML CFDI para analizar, editar nodos y simular cambios fiscales 100% offline.</p>
          </div>
          <Dropzone 
            onFileAccepted={handleFileUpload} 
            accept=".xml,application/xml"
            title="Cargar XML CFDI"
            description="Arrastra tu XML aquí. Todo el procesamiento se realiza en tu navegador."
          />
        </div>
      </div>
    );
  }

  const selectedValue = selectedPath ? deepGet(parsedData, selectedPath) : null;
  const isSelectedObject = typeof selectedValue === 'object' && selectedValue !== null;

  return (
    <div className="flex-1 flex flex-col h-full space-y-6">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between glass-panel p-4 rounded-2xl gap-4">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl">
            <FileJson className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-semibold">{fileName}</h2>
            <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 mt-1">
              <CheckCircle className="w-3 h-3" />
              <span>Parseado exitosamente</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-2 bg-slate-100/50 dark:bg-slate-800/50 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('editor')}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-all",
              activeTab === 'editor' ? "bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            )}
          >
            Editor de Nodos
          </button>
          <button
            onClick={() => setActiveTab('diff')}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-all",
              activeTab === 'diff' ? "bg-white dark:bg-slate-700 shadow-sm text-emerald-600 dark:text-emerald-400" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            )}
          >
            Exportar
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={clearXml}
            className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            Limpiar
          </button>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-sm font-medium transition-all shadow-lg shadow-blue-500/25 active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Exportar Test XML</span>
          </button>
        </div>
      </div>

      {/* Workspace Area */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[500px]">
        {activeTab === 'editor' ? (
          <>
            {/* Tree View (Left - 2 Cols) */}
            <div className="lg:col-span-2 glass-panel rounded-2xl flex flex-col overflow-hidden">
              <div className="p-4 border-b border-slate-200/50 dark:border-slate-700/50 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/50">
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Buscar nodos o atributos..." 
                    className="bg-transparent border-none focus:ring-0 text-sm w-48 sm:w-64 outline-none placeholder:text-slate-400 dark:text-slate-300"
                  />
                </div>
                <button onClick={() => setCollapseVersion(v => v + 1)} className="text-xs flex items-center gap-1 text-slate-500 hover:text-blue-500 transition-colors">
                  <RefreshCw className="w-3 h-3" /> Colapsar Todo
                </button>
              </div>
              <div className="flex-1 overflow-auto p-4 font-mono text-sm leading-relaxed custom-scrollbar">
                <ObjectTreeView data={parsedData} path={[]} onSelect={handleSelectNode} selectedPath={selectedPath} collapseVersion={collapseVersion} />
              </div>
            </div>

            {/* Smart Assistant (Right - 1 Col) */}
            <div className="glass-panel rounded-2xl p-6 flex flex-col overflow-y-auto custom-scrollbar">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded-lg">
                  <Activity className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-lg">Asistente Inteligente</h3>
              </div>

              {!selectedPath ? (
                <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-xl p-4 mb-6">
                  <p className="text-sm text-blue-900 dark:text-blue-200 leading-relaxed">
                    Selecciona un nodo en el árbol para editar sus atributos. El asistente detectará montos fiscales y sugerirá recálculos automáticos.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700/50">
                    <p className="text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Ruta Seleccionada</p>
                    <p className="text-sm font-mono break-all text-blue-600 dark:text-blue-400">
                      {selectedPath.join(' > ')}
                    </p>
                  </div>

                  {!isSelectedObject && (
                    <div className="space-y-3">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Edit3 className="w-4 h-4" /> Editar Valor
                      </label>
                      <input 
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono text-sm"
                      />
                      <div className="flex gap-2">
                        <button onClick={applyEdit} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-xl transition-all shadow-md">
                          Guardar Cambio
                        </button>
                        <button onClick={applyDelete} className="p-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-xl transition-colors border border-red-200 dark:border-red-800/50" title="Eliminar Nodo">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {isSelectedObject && (
                    <div className="space-y-4">
                       <div className="flex gap-2">
                        <button onClick={applyDelete} className="flex-1 flex items-center justify-center gap-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 font-medium py-2 rounded-xl transition-colors border border-red-200 dark:border-red-800/50">
                          <Trash2 className="w-4 h-4" /> Eliminar Objeto
                        </button>
                      </div>
                      
                      <div className="border-t border-slate-200 dark:border-slate-700 pt-4 mt-4 space-y-3">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                          <PlusCircle className="w-4 h-4" /> Añadir Hijo/Atributo
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <input 
                            type="text"
                            placeholder="Clave (ej: @_Importe)"
                            value={newChildKey}
                            onChange={(e) => setNewChildKey(e.target.value)}
                            className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono"
                          />
                          <input 
                            type="text"
                            placeholder="Valor"
                            value={newChildValue}
                            onChange={(e) => setNewChildValue(e.target.value)}
                            className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono"
                          />
                        </div>
                        <button onClick={applyAddChild} disabled={!newChildKey} className="w-full bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-medium py-2 rounded-xl transition-all shadow-md disabled:opacity-50">
                          Añadir
                        </button>
                      </div>
                    </div>
                  )}

                  {renderSmartSuggestions()}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="lg:col-span-3 glass-panel rounded-2xl flex flex-col items-center justify-center p-12 text-center">
             <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-inner">
                <Download className="w-10 h-10" />
             </div>
             <h2 className="text-2xl font-bold mb-4">Exportar CFDI Validado</h2>
             <p className="text-slate-500 dark:text-slate-400 max-w-md mb-8">
                Tus modificaciones han sido aplicadas al árbol sintáctico en memoria. Ahora puedes exportar el XML sanitizado para entornos de QA.
             </p>
             <button 
                onClick={handleExport}
                className="flex items-center gap-3 bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all shadow-lg shadow-emerald-500/25 active:scale-95"
              >
                <Download className="w-6 h-6" />
                <span>Descargar test_{fileName}</span>
              </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ObjectTreeView({ data, name = 'root', depth = 0, path = [], onSelect, selectedPath, collapseVersion = 0 }: { data: any, name?: string, depth?: number, path?: (string|number)[], onSelect: (path: (string|number)[]) => void, selectedPath: (string|number)[] | null, key?: React.Key, collapseVersion?: number }) {
  const [isExpanded, setIsExpanded] = useState(depth < 2);

  useEffect(() => {
    if (collapseVersion > 0) {
      setIsExpanded(false);
    }
  }, [collapseVersion]);

  if (data === null || data === undefined) return null;

  const isSelected = selectedPath && JSON.stringify(path) === JSON.stringify(selectedPath);
  const isAttributes = typeof name === 'string' && name.startsWith('@_');

  if (typeof data !== 'object') {
    return (
      <div 
        onClick={(e) => { e.stopPropagation(); onSelect(path); }}
        className={cn(
          "flex gap-2 ml-4 py-0.5 rounded px-1 transition-colors group cursor-pointer border border-transparent",
          isSelected ? "bg-blue-500/10 border-blue-500/30 dark:bg-blue-900/30" : "hover:bg-slate-100 dark:hover:bg-slate-800/50"
        )}
      >
        <span className={cn(isAttributes ? "text-slate-500" : "text-blue-600 dark:text-blue-400")}>{name}:</span>
        <span className="text-emerald-600 dark:text-emerald-400 break-all">"{String(data)}"</span>
      </div>
    );
  }

  const isArray = Array.isArray(data);
  const keys = Object.keys(data);

  if (keys.length === 0) {
    return (
      <div 
        onClick={(e) => { e.stopPropagation(); onSelect(path); }}
        className={cn(
          "flex gap-2 ml-4 py-0.5 rounded px-1 cursor-pointer border border-transparent",
          isSelected ? "bg-blue-500/10 border-blue-500/30 dark:bg-blue-900/30" : "hover:bg-slate-100 dark:hover:bg-slate-800/50"
        )}
      >
        <span className={cn(isAttributes ? "text-slate-500" : "text-blue-600 dark:text-blue-400")}>{name}:</span>
        <span className="text-slate-400">{isArray ? '[]' : '{}'}</span>
      </div>
    );
  }

  // Handle document root (don't render "root")
  if (depth === 0) {
     return (
        <div className="ml-0">
          {keys.map((key) => (
            <ObjectTreeView key={key} data={data[key]} name={key} depth={depth + 1} path={[key]} onSelect={onSelect} selectedPath={selectedPath} collapseVersion={collapseVersion} />
          ))}
        </div>
     );
  }

  return (
    <div className="ml-4">
      <div 
        className={cn(
          "flex items-center gap-1 py-1 px-1 -ml-1 rounded cursor-pointer transition-colors border border-transparent",
          isSelected ? "bg-blue-500/10 border-blue-500/30 dark:bg-blue-900/30" : "hover:bg-slate-100 dark:hover:bg-slate-800/50"
        )}
        onClick={(e) => { 
          e.stopPropagation(); 
          // If they click the arrow, just toggle. If they click the name, select it.
          // For simplicity, clicking the row toggles AND selects.
          setIsExpanded(!isExpanded); 
          onSelect(path); 
        }}
      >
        <ChevronRight className={cn("w-3.5 h-3.5 text-slate-400 transition-transform", isExpanded && "rotate-90")} />
        <span className={cn("font-semibold", isAttributes ? "text-slate-500" : "text-purple-600 dark:text-purple-400")}>
          {name}
        </span>
        <span className="text-slate-400 text-xs ml-1">{isArray ? `[${keys.length}]` : `{${keys.length}}`}</span>
      </div>
      
      {isExpanded && (
        <div className="border-l border-slate-200 dark:border-slate-700/50 ml-1.5 pl-1.5 my-0.5">
          {keys.map((key) => (
            <ObjectTreeView key={key} data={data[key as any]} name={key} depth={depth + 1} path={[...path, isArray ? parseInt(key) : key]} onSelect={onSelect} selectedPath={selectedPath} collapseVersion={collapseVersion} />
          ))}
        </div>
      )}
    </div>
  );
}
