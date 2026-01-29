import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getCriteriaData, getParametersByCriteria, addParameter, updateParameter, deleteParameter } from '../services/masterService';
import { List, Plus, Edit2, Trash2, X, Save, Filter } from 'lucide-react';

export default function ParameterPage() {
    const { t } = useApp();
    
    // State Data
    const [criteriaList, setCriteriaList] = useState([]);
    const [selectedCriteria, setSelectedCriteria] = useState('');
    const [paramList, setParamList] = useState([]);
    const [loading, setLoading] = useState(false);

    // State Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [currentId, setCurrentId] = useState(null);

    // Form
    const [formData, setFormData] = useState({
        score: 1,
        description: ''
    });

    // 1. Load Daftar Kriteria untuk Dropdown
    useEffect(() => {
        const loadCriteria = async () => {
            const data = await getCriteriaData();
            // Sort by code (C1, C2...)
            data.sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }));
            setCriteriaList(data);
            
            // Auto select pertama jika ada
            if (data.length > 0) {
                setSelectedCriteria(data[0].id);
            }
        };
        loadCriteria();
    }, []);

    // 2. Load Parameter ketika Kriteria Terpilih Berubah
    const fetchParams = async () => {
        if (!selectedCriteria) return;
        setLoading(true);
        try {
            const data = await getParametersByCriteria(selectedCriteria);
            setParamList(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchParams();
    }, [selectedCriteria]);

    // --- HANDLERS (LOGIC TETAP DISIMPAN, UI DIMATIKAN SEMENTARA) ---
    const handleOpenModal = (item = null) => {
        if (!selectedCriteria) {
            alert("Pilih kriteria terlebih dahulu!");
            return;
        }

        if (item) {
            setIsEditMode(true);
            setCurrentId(item.id);
            setFormData({
                score: item.score,
                description: item.description
            });
        } else {
            setIsEditMode(false);
            setCurrentId(null);
            setFormData({
                score: 1,
                description: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                criteriaId: selectedCriteria, // Link ke kriteria induk
                score: parseInt(formData.score),
                description: formData.description
            };

            if (isEditMode) {
                await updateParameter(currentId, payload);
            } else {
                await addParameter(payload);
            }
            fetchParams();
            setIsModalOpen(false);
        } catch (error) {
            alert("Gagal menyimpan data");
        }
    };

    const handleDelete = async (id) => {
        if (confirm("Hapus parameter ini?")) {
            await deleteParameter(id);
            fetchParams();
        }
    };

    return (
        <div className="space-y-6 animate-fade-in pb-20">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <List className="text-indigo-600" />
                        {t('param_title')}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('param_subtitle')}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* SIDEBAR SELECTOR (PILIH KRITERIA) */}
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 h-fit">
                    <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2 text-sm">
                        <Filter size={16}/> {t('lbl_select_crit')}
                    </h3>
                    <div className="space-y-1 max-h-[60vh] overflow-y-auto">
                        {criteriaList.map((crit) => (
                            <button
                                key={crit.id}
                                onClick={() => setSelectedCriteria(crit.id)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex justify-between items-center ${
                                    selectedCriteria === crit.id
                                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 font-bold'
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                                }`}
                            >
                                <span>{crit.code} - {crit.name}</span>
                                {selectedCriteria === crit.id && <div className="w-2 h-2 rounded-full bg-indigo-500"></div>}
                            </button>
                        ))}
                        {criteriaList.length === 0 && <div className="text-xs text-slate-400 p-2">Belum ada kriteria.</div>}
                    </div>
                </div>

                {/* MAIN CONTENT (TABEL PARAMETER) */}
                <div className="md:col-span-3">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                            <h3 className="font-bold text-slate-700 dark:text-slate-200">
                                Daftar Parameter: {criteriaList.find(c => c.id === selectedCriteria)?.name || '-'}
                            </h3>
                            
                            {/* --- TOMBOL TAMBAH DIKOMENTAR --- */}
                            {/* <button onClick={() => handleOpenModal()} className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-sm font-bold shadow flex items-center gap-2 transition">
                                <Plus size={16} /> {t('btn_add_param')}
                            </button> */}
                        </div>
                        
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 uppercase font-bold">
                                    <tr>
                                        <th className="p-4 w-24 text-center">{t('lbl_score')}</th>
                                        <th className="p-4">{t('lbl_param_desc')}</th>
                                        {/* --- KOLOM AKSI DIKOMENTAR --- */}
                                        {/* <th className="p-4 w-32 text-center">Aksi</th> */}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                    {loading ? (
                                        <tr><td colSpan="2" className="p-8 text-center">Loading...</td></tr> // Colspan disesuaikan jadi 2
                                    ) : paramList.length === 0 ? (
                                        <tr><td colSpan="2" className="p-8 text-center text-slate-400">Belum ada parameter untuk kriteria ini.</td></tr>
                                    ) : paramList.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                            <td className="p-4 text-center">
                                                <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-white ${
                                                    item.score >= 4 ? 'bg-green-500' : item.score >= 3 ? 'bg-yellow-500' : 'bg-red-500'
                                                }`}>
                                                    {item.score}
                                                </span>
                                            </td>
                                            <td className="p-4 font-medium text-slate-700 dark:text-slate-300">{item.description}</td>
                                            
                                            {/* --- KOLOM TOMBOL AKSI DIKOMENTAR --- */}
                                            {/* <td className="p-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button onClick={() => handleOpenModal(item)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded transition"><Edit2 size={16}/></button>
                                                    <button onClick={() => handleDelete(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded transition"><Trash2 size={16}/></button>
                                                </div>
                                            </td> */}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- MODAL FORM DIKOMENTAR PENUH --- */}
            {/* {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md border border-slate-200 dark:border-slate-700">
                        <form onSubmit={handleSubmit}>
                            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                                <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                                    {isEditMode ? 'Edit Parameter' : t('btn_add_param')}
                                </h2>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
                            </div>
                            
                            <div className="p-6 space-y-4">
                                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-sm text-indigo-800 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800">
                                    Kriteria: <b>{criteriaList.find(c => c.id === selectedCriteria)?.name}</b>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">{t('lbl_score')} (1-5)</label>
                                    <select 
                                        value={formData.score} 
                                        onChange={e => setFormData({...formData, score: e.target.value})} 
                                        className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                    >
                                        {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">{t('lbl_param_desc')}</label>
                                    <textarea 
                                        required 
                                        rows="3"
                                        value={formData.description} 
                                        onChange={e => setFormData({...formData, description: e.target.value})} 
                                        className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                        placeholder={t('placeholder_desc')}
                                    ></textarea>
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
            )} */}
        </div>
    );
}