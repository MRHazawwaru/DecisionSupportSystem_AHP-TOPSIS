import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getPeriods, createNewPeriod } from '../services/periodService';
import { Calendar, Plus, Clock, CheckCircle, Archive, X, Save } from 'lucide-react';

export default function PeriodPage() {
    const { t } = useApp();
    
    // State
    const [periods, setPeriods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form
    const [formData, setFormData] = useState({
        name: '',
        startDate: '',
        endDate: ''
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await getPeriods();
            setPeriods(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // --- HANDLER ---
    const handleCreate = async (e) => {
        e.preventDefault();
        
        if (!confirm(t('msg_confirm_period'))) return;

        try {
            await createNewPeriod(formData);
            fetchData();
            setIsModalOpen(false);
            setFormData({ name: '', startDate: '', endDate: '' });
            alert("Periode baru berhasil dibuka!");
        } catch (error) {
            alert("Gagal membuat periode: " + error.message);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Calendar className="text-indigo-600" />
                        {t('period_title')}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('period_subtitle')}</p>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-bold shadow flex items-center gap-2 transition"
                >
                    <Plus size={18} /> {t('btn_new_period')}
                </button>
            </div>

            {/* LIST PERIODE */}
            <div className="grid grid-cols-1 gap-4">
                {loading ? <div className="text-center p-10 text-slate-400">Loading data...</div> : 
                 periods.length === 0 ? <div className="text-center p-10 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-300">Belum ada periode. Silakan buat baru.</div> : 
                 
                 periods.map((item) => (
                    <div key={item.id} className={`p-5 rounded-xl border transition-all ${
                        item.isActive 
                        ? 'bg-white dark:bg-slate-800 border-green-400 shadow-md ring-1 ring-green-400' 
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 opacity-75 hover:opacity-100'
                    }`}>
                        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                            
                            {/* INFO KIRI */}
                            <div className="flex items-center gap-4">
                                <div className={`p-3 rounded-full ${item.isActive ? 'bg-green-100 text-green-600' : 'bg-slate-200 text-slate-500'}`}>
                                    {item.isActive ? <Clock size={24}/> : <Archive size={24}/>}
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                                        {item.name}
                                        {item.isActive && (
                                            <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full border border-green-200 uppercase font-bold tracking-wider">
                                                {t('status_active')}
                                            </span>
                                        )}
                                    </h3>
                                    <div className="text-sm text-slate-500 flex items-center gap-2 mt-1">
                                        <Calendar size={14}/> {item.startDate} — {item.endDate}
                                    </div>
                                </div>
                            </div>

                            {/* INFO KANAN (STATUS) */}
                            <div className="text-right">
                                {item.isActive ? (
                                    <div className="text-green-600 text-sm font-medium flex items-center gap-1">
                                        <CheckCircle size={16}/> {t('statPerio')}
                                    </div>
                                ) : (
                                    <div className="text-slate-400 text-sm font-medium">
                                        {t('status_closed')}
                                    </div>
                                )}
                                {/* Jika ada hasil final nanti, bisa ditampilkan di sini */}
                                {item.finalResult && (
                                    <div className="mt-1 text-xs text-indigo-500 font-bold">
                                        Has Result: {item.finalResult.winnerName}
                                    </div>
                                )}
                            </div>

                        </div>
                    </div>
                 ))
                }
            </div>

            {/* MODAL BUAT PERIODE */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md border border-slate-200 dark:border-slate-700">
                        <form onSubmit={handleCreate}>
                            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                                <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                                    {t('btn_new_period')}
                                </h2>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
                            </div>
                            
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">{t('lbl_period_name')}</label>
                                    <input 
                                        type="text" required 
                                        value={formData.name} 
                                        onChange={e => setFormData({...formData, name: e.target.value})} 
                                        className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                        placeholder="Contoh: Evaluasi Q3 2025"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1">Start Date</label>
                                        <input 
                                            type="date" required 
                                            value={formData.startDate} 
                                            onChange={e => setFormData({...formData, startDate: e.target.value})} 
                                            className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1">End Date</label>
                                        <input 
                                            type="date" required 
                                            value={formData.endDate} 
                                            onChange={e => setFormData({...formData, endDate: e.target.value})} 
                                            className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                        />
                                    </div>
                                </div>
                                <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 text-xs rounded border border-yellow-200 dark:border-yellow-800">
                                    ⚠️ {t('msg_confirm_period')}
                                </div>
                            </div>

                            <div className="p-6 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-bold">{t('btn_cancel')}</button>
                                <button type="submit" className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow flex items-center gap-2">
                                    <Save size={16} /> {t('openPerio')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}