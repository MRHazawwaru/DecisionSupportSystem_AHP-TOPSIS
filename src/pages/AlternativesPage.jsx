import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getSaasData, addSaasData, updateSaasData, deleteSaasData } from '../services/saasService';
import { seedDatabase } from '../utils/seedData';
import { Database, Plus, Edit2, Trash2, X, Save, Layers, DollarSign, Search, Loader2 } from 'lucide-react';

export default function AlternativesPage() {
    const { t, formatMoney, currency, EXCHANGE_RATE } = useApp();
    
    // State Data
    const [saasList, setSaasList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    
    // State Modal & Proses
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false); // State Loading Tombol
    
    // Form Data State
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        pricing: [{ 
            name: 'Standard', 
            price: 0, 
            scores: { c2: 3, c3: 3, c4: 3, c5: 3, c6: 3, c7: 3 } 
        }]
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await getSaasData();
            setSaasList(data);
        } catch (error) { console.error(error); } finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);

    const filteredList = saasList.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // --- HANDLERS (LOGIC DEEP COPY UNTUK FIX BUG INPUT) ---

    const handleTierChange = (index, field, value) => {
        setFormData(prev => {
            const newPricing = [...prev.pricing]; // Copy Array
            newPricing[index] = { ...newPricing[index], [field]: value }; // Copy Object Tier
            return { ...prev, pricing: newPricing };
        });
    };

    const handleTierPriceChange = (index, value) => {
        const rawValue = value.replace(/\D/g, '');
        const numericValue = rawValue === '' ? 0 : parseInt(rawValue, 10);
        
        setFormData(prev => {
            const newPricing = [...prev.pricing];
            newPricing[index] = { ...newPricing[index], price: numericValue };
            return { ...prev, pricing: newPricing };
        });
    };

    // PERBAIKAN UTAMA: DEEP COPY UNTUK SKOR
    // Ini memastikan React mendeteksi perubahan nilai skor di nested array
    const handleTierScoreChange = (tierIndex, criteriaKey, value) => {
        setFormData(prev => {
            const newPricing = [...prev.pricing]; // 1. Copy Array Pricing
            
            // 2. Copy Object Tier yang sedang diedit
            newPricing[tierIndex] = {
                ...newPricing[tierIndex],
                
                // 3. Copy Object Scores di dalam Tier tersebut
                scores: {
                    ...newPricing[tierIndex].scores,
                    [criteriaKey]: Number(value) // Update nilai spesifik
                }
            };

            return { ...prev, pricing: newPricing };
        });
    };

    const handleAddTier = () => {
        setFormData(prev => ({
            ...prev,
            pricing: [...prev.pricing, { 
                name: '', price: 0, 
                scores: { c2: 3, c3: 3, c4: 3, c5: 3, c6: 3, c7: 3 } 
            }]
        }));
    };

    const handleRemoveTier = (index) => {
        setFormData(prev => ({
            ...prev,
            pricing: prev.pricing.filter((_, i) => i !== index)
        }));
    };

    // --- SUBMIT DENGAN REAL LOADING STATE ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true); // Mulai Loading

        try {
            // Ambil skor dari tier pertama sebagai fallback (biar data backward compatible)
            const payload = { ...formData, scores: formData.pricing[0].scores };
            
            if (isEditMode) {
                await updateSaasData(currentId, payload);
            } else {
                await addSaasData(payload);
            }
            
            await fetchData(); // Tunggu refresh data selesai
            setIsModalOpen(false);
            alert(t('success_save'));
        } catch (error) { 
            alert("Error saving data: " + error.message); 
        } finally {
            setIsSubmitting(false); // Stop Loading (Apapun yang terjadi)
        }
    };

    const handleDelete = async (id) => {
        if (confirm(t('confirm_delete'))) { 
            await deleteSaasData(id); 
            fetchData(); 
        }
    };

    const handleOpenModal = (data = null) => {
        if (data) {
            setIsEditMode(true);
            setCurrentId(data.id);
            setFormData({
                name: data.name,
                description: data.description || '',
                pricing: data.pricing.map(p => ({
                    ...p,
                    scores: p.scores || data.scores || { c2: 3, c3: 3, c4: 3, c5: 3, c6: 3, c7: 3 }
                }))
            });
        } else {
            setIsEditMode(false);
            setCurrentId(null);
            setFormData({
                name: '', description: '',
                pricing: [{ 
                    name: 'Standard', price: 0, 
                    scores: { c2: 3, c3: 3, c4: 3, c5: 3, c6: 3, c7: 3 } 
                }]
            });
        }
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Database className="text-indigo-600" />
                        {t('alt_title')}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('alt_subtitle')}</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={seedDatabase} className="bg-red-100 text-red-600 px-4 py-2 rounded-lg font-bold hover:bg-red-200 transition text-s">
                        ⚡ Reset Data
                    </button>
                    <button onClick={() => handleOpenModal()} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-bold shadow flex items-center gap-2 transition">
                        <Plus size={18} /> {t('btn_add_saas')}
                    </button>
                </div>
            </div>

            {/* SEARCH */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                    type="text" 
                    placeholder={t('search')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
            </div>

            {/* TABLE LIST */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                {loading ? <div className="p-8 text-center text-slate-500">Loading...</div> : 
                 filteredList.length === 0 ? <div className="p-8 text-center text-slate-500">Data tidak ditemukan.</div> : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 uppercase font-bold">
                                <tr>
                                    <th className="p-4">{t('lbl_saas_name')}</th>
                                    <th className="p-4">{t('lbl_pricing_tiers')}</th>
                                    <th className="p-4 text-center">{t('act')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                {filteredList.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                        <td className="p-4 w-1/4 align-top">
                                            <div className="font-bold text-slate-800 dark:text-white text-lg">{item.name}</div>
                                            <div className="text-xs text-slate-400 mt-1">{item.description}</div>
                                        </td>
                                        <td className="p-4 align-top">
                                            <div className="flex flex-col gap-3">
                                                {item.pricing.map((tier, idx) => (
                                                    <div key={idx} className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                                                        <div className="flex justify-between items-center mb-2">
                                                            <span className="font-bold text-indigo-700 dark:text-indigo-300 text-sm">{tier.name}</span>
                                                            <span className="font-mono font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 px-2 py-1 rounded border dark:border-slate-600">
                                                                {formatMoney(tier.price)}
                                                            </span>
                                                        </div>
                                                        <div className="grid grid-cols-6 gap-1">
                                                            {['c2','c3','c4','c5','c6','c7'].map(k => {
                                                                const score = tier.scores ? tier.scores[k] : (item.scores ? item.scores[k] : '-');
                                                                return (
                                                                    <div key={k} className="text-center">
                                                                        <span className="block text-[11px] text-slate-400 uppercase">{k}</span>
                                                                        <span className={`inline-block px-1.5 py-0.5 rounded text-[12px] font-bold text-white ${k==='c5'||k==='c6' ? 'bg-red-400' : 'bg-indigo-400'}`}>
                                                                            {score}
                                                                        </span>
                                                                    </div>
                                                                )
                                                            })}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="p-4 text-center align-middle">
                                            <div className="flex items-center justify-center gap-2">
                                                <button onClick={() => handleOpenModal(item)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded transition"><Edit2 size={22}/></button>
                                                <button onClick={() => handleDelete(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded transition"><Trash2 size={22}/></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* MODAL FORM */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-700">
                        <form onSubmit={handleSubmit}>
                            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center sticky top-0 bg-white dark:bg-slate-800 z-10">
                                <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                                    {isEditMode ? 'Edit SaaS' : t('btn_add_saas')}
                                </h2>
                                <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
                            </div>

                            <div className="p-6 space-y-6">
                                {/* Basic Info */}
                                <div className="grid grid-cols-1 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">{t('lbl_saas_name')}</label>
                                        <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Ex: Sprout Social" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">{t('lbl_desc')}</label>
                                        <input type="text" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full p-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none" placeholder={t('descSaaS')} />
                                    </div>
                                </div>

                                {/* Multi-Tier Pricing & Scoring */}
                                <div className="bg-slate-50 dark:bg-slate-700/30 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="font-bold text-green-600 dark:text-green-400 flex items-center gap-2">
                                            <DollarSign size={18} /> {t('PackSaaS')}
                                        </h3>
                                        <button type="button" onClick={handleAddTier} className="text-xs bg-green-600 text-white px-3 py-1.5 rounded hover:bg-green-700 flex items-center gap-1 transition">
                                            <Plus size={14} /> {t('addPack')}
                                        </button>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        {formData.pricing.map((tier, idx) => (
                                            <div key={idx} className="bg-white dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-600 shadow-sm relative">
                                                
                                                {/* Header Tier */}
                                                <div className="flex gap-4 items-start mb-6">
                                                    <div className="flex-1">
                                                        <label className="block text-xs text-slate-400 mb-1">{t('namPack')}</label>
                                                        <input type="text" value={tier.name} onChange={(e) => handleTierChange(idx, 'name', e.target.value)} className="w-full p-2 border rounded dark:bg-slate-700 dark:border-slate-500 dark:text-white text-sm font-bold" required />
                                                    </div>
                                                    <div className="w-40">
                                                        <label className="block text-xs text-slate-400 mb-1">{t('priPack')}</label>
                                                        <div className="relative">
                                                            <span className="absolute left-2 top-2 text-slate-400 text-sm">$</span>
                                                            <input type="text" value={tier.price === 0 ? '' : tier.price.toLocaleString('en-US')} onChange={(e) => handleTierPriceChange(idx, e.target.value)} className="w-full p-2 pl-5 border rounded dark:bg-slate-700 dark:border-slate-500 dark:text-white text-sm font-mono" required />
                                                        </div>
                                                        <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
                                                            ≈ Rp {(tier.price * EXCHANGE_RATE).toLocaleString('id-ID')}
                                                        </div>
                                                    </div>
                                                    {formData.pricing.length > 1 && (
                                                        <button type="button" onClick={() => handleRemoveTier(idx)} className="mt-6 p-2 text-red-500 hover:bg-red-50 rounded"><Trash2 size={18} /></button>
                                                    )}
                                                </div>

                                                {/* Skor Spesifik Tier Ini */}
                                                <div className="grid grid-cols-3 md:grid-cols-6 gap-2 pt-2 border-t border-dashed border-slate-200 dark:border-slate-700">
                                                    {['c2', 'c3', 'c4', 'c5', 'c6', 'c7'].map((key) => (
                                                        <div key={key}>
                                                            <label className={`block text-[10px] uppercase font-bold mb-1 truncate ${key==='c5'||key==='c6' ? 'text-red-500' : 'text-slate-500'}`}>
                                                                {key}
                                                            </label>
                                                            <select 
                                                                value={tier.scores[key]}
                                                                onChange={(e) => handleTierScoreChange(idx, key, e.target.value)}
                                                                className="w-full p-1.5 text-xs border rounded dark:bg-slate-700 dark:border-slate-500 dark:text-white text-center font-bold"
                                                            >
                                                                {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                                                            </select>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* FOOTER TOMBOL SIMPAN (DENGAN LOADING ANIMATION) */}
                            <div className="p-6 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-3 bg-slate-50 dark:bg-slate-800 rounded-b-xl sticky bottom-0">
                                <button 
                                    type="button" 
                                    onClick={() => setIsModalOpen(false)} 
                                    className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg font-bold transition"
                                    disabled={isSubmitting} // Disable saat loading
                                >
                                    {t('btn_cancel')}
                                </button>
                                
                                <button 
                                    type="submit" 
                                    disabled={isSubmitting} // Disable saat loading
                                    className={`px-6 py-2 rounded-lg font-bold shadow flex items-center gap-2 transition ${
                                        isSubmitting 
                                        ? 'bg-indigo-400 cursor-not-allowed text-white' 
                                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                    }`}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" /> 
                                            Memproses...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={18} /> 
                                            {t('btn_save')}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}