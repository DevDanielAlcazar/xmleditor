import React, { useEffect, useState } from 'react';
import { useAppStore } from './store/useAppStore';
import { useAdminStore } from './store/useAdminStore';
import { Moon, Sun, Code2, Scissors, Settings2, Lock, X, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import XmlEditorModule from './modules/XmlEditorModule';
import SplitterModule from './modules/SplitterModule';
import FilterModule from './modules/FilterModule';

export default function App() {
  const { theme, toggleTheme, activeModule, setActiveModule } = useAppStore();
  const { globalMessage, setGlobalMessage } = useAdminStore();
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [isAdminAuth, setIsAdminAuth] = useState(false);
  const [editGlobalMessage, setEditGlobalMessage] = useState(globalMessage);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === 'R3n4t42017#!') {
      setIsAdminAuth(true);
      setAdminPassword('');
    } else {
      alert('Contraseña incorrecta');
    }
  };

  const saveAdminSettings = () => {
    setGlobalMessage(editGlobalMessage);
    setShowAdminLogin(false);
  };

  return (
    <div className="flex flex-col min-h-screen relative">
      {globalMessage && (
        <div className="bg-blue-600 text-white text-center py-2 px-4 text-sm font-medium">
          {globalMessage}
        </div>
      )}
      {/* Navbar */}
      <header className="sticky top-0 z-50 glass border-b dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              Glouu <span className="text-gradient">Workspace</span>
            </h1>
          </div>

          <nav className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/50 p-1 rounded-xl">
            <button
              onClick={() => setActiveModule('xml')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeModule === 'xml'
                  ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4" />
                <span>Editor XML</span>
              </div>
            </button>
            <button
              onClick={() => setActiveModule('filter')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeModule === 'filter'
                  ? 'bg-white dark:bg-slate-700 shadow-sm text-fuchsia-600 dark:text-fuchsia-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4" />
                <span>Filtrador</span>
              </div>
            </button>
            <button
              onClick={() => setActiveModule('splitter')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeModule === 'splitter'
                  ? 'bg-white dark:bg-slate-700 shadow-sm text-violet-600 dark:text-violet-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <Scissors className="w-4 h-4" />
                <span>Divisor de Docs</span>
              </div>
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700"
              aria-label="Cambiar tema"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 flex flex-col">
        <AnimatePresence mode="wait">
          {activeModule === 'xml' ? (
            <motion.div
              key="xml"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col"
            >
              <XmlEditorModule />
            </motion.div>
          ) : activeModule === 'filter' ? (
            <motion.div
              key="filter"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col"
            >
              <FilterModule />
            </motion.div>
          ) : (
            <motion.div
              key="splitter"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col"
            >
              <SplitterModule />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-auto py-6 text-center text-sm text-slate-500 dark:text-slate-400 glass border-t dark:border-slate-800/80">
        <p className="font-medium">Realizado con <span className="text-red-500 mx-1">♥</span> por Jesús Daniel Nava Alcázar</p>
        <a href="mailto:dev.daniel.alcazar@gmail.com" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors mt-1 inline-block">dev.daniel.alcazar@gmail.com</a>
        <button 
          onClick={() => setShowAdminLogin(true)} 
          className="w-3 h-3 rounded-full bg-slate-200 dark:bg-slate-800 mx-auto mt-4 block opacity-30 hover:opacity-100 transition-opacity" 
          aria-label="Admin Access"
        />
      </footer>

      {/* Admin Modal */}
      <AnimatePresence>
        {showAdminLogin && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel p-6 rounded-2xl max-w-sm w-full relative"
            >
              <button 
                onClick={() => { setShowAdminLogin(false); setIsAdminAuth(false); }}
                className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg">
                  <Lock className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold">Panel de Control</h2>
              </div>

              {!isAdminAuth ? (
                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Contraseña</label>
                    <input 
                      type="password" 
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      placeholder="••••••••"
                      autoFocus
                    />
                  </div>
                  <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-xl transition-all">
                    Ingresar
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Mensaje Global (Anuncio)</label>
                    <textarea 
                      value={editGlobalMessage}
                      onChange={(e) => setEditGlobalMessage(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none transition-all h-24 resize-none"
                      placeholder="Mensaje para todos los visitantes..."
                    />
                  </div>
                  <button onClick={saveAdminSettings} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-xl transition-all">
                    Guardar Cambios
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
