import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getCriteriaData, addCriteria, updateCriteria, deleteCriteria } from '../services/masterService';
import { List, Plus, Edit2, Trash2, X, Save, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function CriteriaPage() {
    const { t } = useApp();
    
    // State
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [currentId, setCurrentId] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        code: '',       // C1, C2...
        name: '',       // Nama Kriteria
        attribute: 'BENEFIT', // 'COST' atau 'BENEFIT'
        isFilter: false // true = Hard Constraint, false = Soft Constraint
    });

    // --- LOAD DATA ---
    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await getCriteriaData();
            // Sort manual jaga-jaga kalau firestore index belum ready
            data.sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }));
            setList(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // --- HANDLERS (LOGIC TETAP DISIMPAN, TAPI UI DIMATIKAN) ---
    const handleOpenModal = (item = null) => {
        if (item) {
            setIsEditMode(true);
            setCurrentId(item.id);
            setFormData({
                code: item.code,
                name: item.name,
                attribute: item.attribute || 'BENEFIT',
                isFilter: item.isFilter || false
            });
        } else {
            setIsEditMode(false);
            setCurrentId(null);
            // Auto generate kode sederhana (C + jumlah data + 1)
            const nextNum = list.length + 1;
            setFormData({
                code: `C${nextNum}`,
                name: '',
                attribute: 'BENEFIT',
                isFilter: false
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditMode) {
                await updateCriteria(currentId, formData);
            } else {
                await addCriteria(formData);
            }
            fetchData();
            setIsModalOpen(false);
        } catch (error) {
            alert("Gagal menyimpan data");
        }
    };

    const handleDelete = async (id) => {
        if(confirm("Hapus kriteria ini?")) {
            await deleteCriteria(id);
            fetchData();
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <List className="text-indigo-600" />
                        {t('crit_title')}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('crit_subtitle')}</p>
                </div>
                
                {/* --- TOMBOL TAMBAH (DIKOMENTAR UNTUK PRESENTASI/READ-ONLY) --- */}
                {/* <button onClick={() => handleOpenModal()} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-bold shadow flex items-center gap-2 transition">
                    <Plus size={18} /> {t('btn_add_crit')}
                </button>
                */}
            </div>

            {/* TABLE */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 uppercase font-bold">
                            <tr>
                                <th className="p-4">{t('lbl_code')}</th>
                                <th className="p-4">{t('lbl_name')}</th>
                                <th className="p-4 text-center">{t('lbl_attr')}</th>
                                <th className="p-4 text-center">{t('lbl_type')}</th>
                                {/* --- KOLOM AKSI DIKOMENTAR --- */}
                                {/* <th className="p-4 text-center">Aksi</th> */}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {loading ? (
                                <tr><td colSpan="4" className="p-8 text-center">Loading...</td></tr> // Colspan disesuaikan jadi 4
                            ) : list.length === 0 ? (
                                <tr><td colSpan="4" className="p-8 text-center">Belum ada kriteria.</td></tr>
                            ) : list.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                    <td className="p-4 font-bold text-slate-700 dark:text-slate-200">{item.code}</td>
                                    <td className="p-4 font-medium text-slate-800 dark:text-white">{item.name}</td>
                                    <td className="p-4 text-center">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                                            item.attribute === 'COST' 
                                            ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' 
                                            : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                        }`}>
                                            {item.attribute}
                                        </span>
                                    </td>
                                    <td className="p-4 text-center">
                                        {item.isFilter ? (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800">
                                                <AlertCircle size={12} /> {t('badge_hard')}
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800">
                                                <CheckCircle2 size={12} /> {t('badge_soft')}
                                            </span>
                                        )}
                                    </td>
                                    
                                    {/* --- KOLOM TOMBOL AKSI DIKOMENTAR --- */}
                                    {/* <td className="p-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <button onClick={() => handleOpenModal(item)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded transition"><Edit2 size={16}/></button>
                                            <button onClick={() => handleDelete(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded transition"><Trash2 size={16}/></button>
                                        </div>
                                    </td> 
                                    */}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* --- MODAL FORM DIKOMENTAR PENUH (HIDDEN) --- */}
            {/* {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md border border-slate-200 dark:border-slate-700">
                        <form onSubmit={handleSubmit}>
                            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                                <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                                    {isEditMode ? 'Edit Kriteria' : t('btn_add_crit')}
                                </h2>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
                            </div>
                            
                            <div className="p-6 space-y-4">
                                <div className="flex gap-4">
                                    <div className="w-1/3">
                                        <label className="block text-xs font-bold text-slate-500 mb-1">{t('lbl_code')}</label>
                                        <input type="text" required value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                                    </div>
                                    <div className="w-2/3">
                                        <label className="block text-xs font-bold text-slate-500 mb-1">{t('lbl_name')}</label>
                                        <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 dark:text-white" />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">{t('lbl_attr')}</label>
                                    <select value={formData.attribute} onChange={e => setFormData({...formData, attribute: e.target.value})} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 dark:text-white">
                                        <option value="BENEFIT">{t('opt_benefit')}</option>
                                        <option value="COST">{t('opt_cost')}</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-2">{t('lbl_type')}</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button 
                                            type="button"
                                            onClick={() => setFormData({...formData, isFilter: true})}
                                            className={`p-3 rounded-lg border text-xs font-bold text-center transition ${
                                                formData.isFilter 
                                                ? 'bg-red-50 border-red-500 text-red-700 ring-1 ring-red-500' 
                                                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                                            }`}
                                        >
                                            {t('opt_hard')}
                                        </button>
                                        <button 
                                            type="button"
                                            onClick={() => setFormData({...formData, isFilter: false})}
                                            className={`p-3 rounded-lg border text-xs font-bold text-center transition ${
                                                !formData.isFilter 
                                                ? 'bg-green-50 border-green-500 text-green-700 ring-1 ring-green-500' 
                                                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                                            }`}
                                        >
                                            {t('opt_soft')}
                                        </button>
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-2">
                                        *Hard Constraint akan memfilter/menggugurkan alternatif yang tidak memenuhi syarat. Soft Constraint hanya mempengaruhi skor ranking.
                                    </p>
                                </div>
                            </div>

                            <div className="p-6 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-bold">Batal</button>
                                <button type="submit" className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow flex items-center gap-2">
                                    <Save size={16} /> Simpan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            */}
        </div>
    );
}