import React from 'react';
import { useApp } from '../context/AppContext';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Database, 
  Calculator, 
  TableProperties, 
  List, 
  Table, 
  LogOut, 
  X 
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function Sidebar({ isOpen, setIsOpen }) {
  const { logout } = useAuth();
  const { t } = useApp();

  const navClass = ({ isActive }) => 
    `flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
      isActive 
        ? 'bg-indigo-600 text-white shadow-md' 
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`;

  const txt_dash = t('dashboard');
  const txt_perio = t('perioMn');
  const txt_altv = t('alternatives');
  const txt_ahp = t('matrix_ahp');
  const txt_sim = t('simulation');
  const txt_hist = t('histAstM');
  const txt_crit = t('critM');
  const txt_ri = t('indxRndm');
  const txt_logout = t('logout');

  return (
    <>
      <div 
        className={`fixed inset-0 z-40 bg-black/50 lg:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
      />

      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out shadow-2xl flex flex-col ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold tracking-wider text-indigo-400">Luna Boga Narayan</h1>
            <p className="text-xs text-slate-400 mt-1">Decision Support System</p>
          </div>
          <button onClick={() => setIsOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
          <NavLink to="/dashboard" className={navClass} onClick={() => setIsOpen(false)}>
            <LayoutDashboard size={20} className="mr-3" />
            <span className="font-medium">{txt_dash}</span>
          </NavLink>
          <NavLink to="/period" className={navClass} onClick={() => setIsOpen(false)}>
            <LayoutDashboard size={20} className="mr-3" />
            <span className="font-medium">{txt_perio}</span>
          </NavLink>
          <NavLink to="/alternatives" className={navClass} onClick={() => setIsOpen(false)}>
            <Database size={20} className="mr-3" />
            <span className="font-medium">{txt_altv}</span>
          </NavLink>
          <NavLink to="/ahp" className={navClass} onClick={() => setIsOpen(false)}>
            <TableProperties size={20} className="mr-3" />
            <span className="font-medium">{txt_ahp}</span>
          </NavLink>
          <NavLink to="/simulation" className={navClass} onClick={() => setIsOpen(false)}>
            <Calculator size={20} className="mr-3" />
            <span className="font-medium">{txt_sim}</span>
          </NavLink>
          <NavLink to="/history" className={navClass} onClick={() => setIsOpen(false)}>
            <Calculator size={20} className="mr-3" />
            <span className="font-medium">{txt_hist}</span>
          </NavLink>
          <div className="pt-6 pb-2 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
            Master Data
          </div>
          <NavLink to="/criteria" className={navClass} onClick={() => setIsOpen(false)}>
            <List size={20} className="mr-3" />
            <span className="font-medium">{txt_crit}</span>
          </NavLink>
          <NavLink to="/parameter" className={navClass} onClick={() => setIsOpen(false)}>
            <List size={20} className="mr-3" />
            <span className="font-medium">Parameter</span>
          </NavLink>
          <NavLink to="/master-ri" className={navClass} onClick={() => setIsOpen(false)}>
            <Table size={20} className="mr-3" />
            <span className="font-medium">{txt_ri}</span>
          </NavLink>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button onClick={logout} className="w-full flex items-center justify-center px-4 py-2 rounded-lg bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white transition-colors">
            <LogOut size={18} className="mr-2" />
            <span className="text-sm font-medium">{txt_logout}</span>
          </button>
        </div>
      </aside>
    </>
  );
}