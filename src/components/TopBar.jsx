import React from 'react';
import { Menu, Moon, Sun, Globe, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../hooks/useAuth';

export default function TopBar({ toggleSidebar }) {
  // Ambil state global dari Context dan Auth
  const { currency, setCurrency, lang, setLang, darkMode, setDarkMode, t } = useApp();
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-20 transition-colors duration-300">
      
      {/* Kiri: Hamburger Menu (Hanya muncul di Mobile) & Judul */}
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar} 
          className="p-2 lg:hidden rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-300"
        >
            <Menu size={24} />
        </button>
        
        {/* Breadcrumb / Page Title bisa ditaruh sini nanti, sementara Nama PT */}
        <h2 className="hidden sm:block text-sm font-semibold text-slate-500 dark:text-slate-400 tracking-wide uppercase">
            {t('headLineTop')}
        </h2>
      </div>

      {/* Kanan: Settings & Profile */}
      <div className="flex items-center gap-3">
        
        {/* Group 1: Toggle Settings (Currency, Lang, Theme) */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1 border border-slate-200 dark:border-slate-700">
            
            {/* Currency Toggle */}
            <button 
                onClick={() => setCurrency(currency === 'IDR' ? 'USD' : 'IDR')}
                className="px-3 py-1.5 text-xs font-bold rounded-md transition-all flex items-center gap-1 hover:bg-white dark:hover:bg-slate-700 shadow-sm"
                title="Ganti Mata Uang"
            >
                <span className={currency === 'IDR' ? 'text-green-600' : 'text-slate-400'}>Rp</span>
                <span className="text-slate-300">/</span>
                <span className={currency === 'USD' ? 'text-green-600' : 'text-slate-400'}>$</span>
            </button>

            <div className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1"></div>

            {/* Language Toggle */}
            <button 
                onClick={() => setLang(lang === 'ID' ? 'EN' : 'ID')}
                className="px-2 py-1.5 text-xs font-bold rounded-md hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all"
                title="Ganti Bahasa"
            >
                {lang}
            </button>

            <div className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1"></div>

            {/* Dark Mode Toggle */}
            <button 
                onClick={() => setDarkMode(!darkMode)}
                className="p-1.5 rounded-md hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all"
                title="Mode Gelap/Terang"
            >
                {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
        </div>

        {/* Divider */}
        <div className="hidden sm:block w-px h-8 bg-slate-200 dark:bg-slate-700 mx-2"></div>

        {/* Group 2: User Profile */}
        <div className="flex items-center gap-3 pl-2">
            <div className="text-right hidden md:block">
                <div className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
                    {user?.displayName || 'Administrator'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                    {user?.email || 'admin@janji.com'}
                </div>
            </div>
            
            <div className="h-9 w-9 rounded-full bg-indigo-100 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 overflow-hidden">
                {user?.photoURL ? (
                    <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
                ) : (
                    <User size={18} />
                )}
            </div>
        </div>

      </div>
    </header>
  );
}