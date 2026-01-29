import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom'; // IMPORT PENTING
import { useApp } from '../context/AppContext';
import { getPeriods, getArchivesByPeriod, getAllArchives, saveComparison, deleteArchive } from '../services/periodService';
import { History, Calendar, CheckCircle, ChevronDown, ChevronUp, BarChart2, Save, X, Trash2, ArrowRight, Filter, Globe, Sparkles, Zap, Loader2, Award, Trophy } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

// --- CSS INJECTED UNTUK ANIMASI SMOOTH ---
const gradientStyle = `
  @keyframes gradient-xy {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  .animate-gradient-xy {
    background-size: 200% 200%;
    animation: gradient-xy 6s ease infinite;
  }
`;

// --- KOMPONEN OVERLAY LOADING (PAKAI PORTAL) ---
// Ini akan dirender langsung di <body>, jadi pasti full screen tanpa gap
const FusionLoading = () => {
    return createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-900/95 backdrop-blur-md flex flex-col items-center justify-center animate-fade-in w-screen h-screen">
            <div className="relative">
                <div className="w-32 h-32 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <Zap className="text-yellow-400 animate-pulse" size={48} fill="currentColor"/>
                </div>
                <div className="absolute top-0 left-0 w-32 h-32 animate-ping opacity-20 bg-indigo-500 rounded-full"></div>
            </div>
            <h2 className="mt-8 text-3xl font-bold text-white tracking-widest uppercase animate-pulse">
                Menganalisis Skenario...
            </h2>
            <p className="text-indigo-300 text-lg mt-2 font-light">Menggabungkan Data & Menghitung Delta</p>
        </div>,
        document.body
    );
};

// --- KOMPONEN MODAL (PAKAI PORTAL JUGA BIAR AMAN) ---
const ModalPortal = ({ children }) => {
    return createPortal(
        <div className="fixed inset-0 z-[9990] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in w-screen h-screen">
            {children}
        </div>,
        document.body
    );
};

export default function HistoryPage() {
    const { t, formatMoney } = useApp();
    
    // Data State
    const [periods, setPeriods] = useState([]);
    const [selectedPeriodId, setSelectedPeriodId] = useState('ALL');
    const [archives, setArchives] = useState([]); 
    const [loading, setLoading] = useState(true);
    
    // UI State
    const [expandedId, setExpandedId] = useState(null);
    const [selectedIds, setSelectedIds] = useState([]); 
    
    // Animation & Modal State
    const [isFusing, setIsFusing] = useState(false); 
    const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
    const [compareTitle, setCompareTitle] = useState('');

    // Load Data
    useEffect(() => {
        const loadPeriods = async () => {
            const data = await getPeriods();
            setPeriods(data);
        };
        loadPeriods();
    }, []);

    const fetchArchives = async () => {
        setLoading(true);
        try {
            let data = [];
            if (selectedPeriodId === 'ALL') {
                data = await getAllArchives();
            } else {
                data = await getArchivesByPeriod(selectedPeriodId);
            }
            setArchives(data);
            setSelectedIds([]); 
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchArchives(); }, [selectedPeriodId]);

    const getPeriodName = (pid) => {
        const p = periods.find(item => item.id === pid);
        return p ? p.name : 'Unknown Period';
    };

    // --- HANDLERS ---
    const toggleSelection = (id) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(selectedIds.filter(itemId => itemId !== id));
        } else {
            if (selectedIds.length >= 4) return alert("Maksimal 4 item untuk menjaga grafik tetap rapi.");
            setSelectedIds([...selectedIds, id]);
        }
    };

    const handleStartCompare = () => {
        setIsFusing(true);
        setTimeout(() => {
            setIsFusing(false);
            setCompareTitle(`Komparasi ${selectedIds.length} Skenario`);
            setIsCompareModalOpen(true);
        }, 2500); // Sedikit lebih lama biar dramatis
    };

    const handleSaveComparison = async () => {
        if (!compareTitle) return alert("Isi judul dulu!");
        try {
            const selectedData = archives.filter(a => selectedIds.includes(a.id));
            const targetPeriodId = selectedPeriodId === 'ALL' && periods.length > 0 ? periods[0].id : selectedPeriodId;
            await saveComparison(targetPeriodId, compareTitle, selectedData);
            alert("Berhasil! Komparasi Penilaian Selesai.");
            setIsCompareModalOpen(false);
            fetchArchives(); 
        } catch (error) {
            alert("Error: " + error.message);
        }
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if(confirm("Hapus arsip ini?")) {
            await deleteArchive(id);
            fetchArchives();
        }
    };

    // Helpers Chart & Data
    const getChartData = () => {
        const selectedData = archives.filter(a => selectedIds.includes(a.id));
        return selectedData.map(a => ({
            name: a.name,
            winner: a.data.topRanking[0].name,
            score: a.data.topRanking[0].v,
            price: a.data.topRanking[0].price,
            tier: a.data.topRanking[0].tierName
        }));
    };

    const getSavedChartData = (summaryData) => {
        return summaryData.map(d => ({
            name: d.sourceName,
            winner: d.winnerName,
            score: d.winnerScore,
            price: d.price
        }));
    };

    const getScoreGap = (data) => {
        if(data.length < 2) return 0;
        const max = Math.max(...data.map(d => d.score));
        const min = Math.min(...data.map(d => d.score));
        return (max - min).toFixed(4);
    };

    return (
        <div className="space-y-8 animate-fade-in pb-24 relative">
            <style>{gradientStyle}</style>
            
            {/* PORTAL RENDERING UNTUK OVERLAY FULLSCREEN */}
            {isFusing && <FusionLoading />}

            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between md:items-end gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <History className="text-indigo-600" /> {t('histAsst')}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                        {t('subTitleHist')}
                    </p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-2">
                    {selectedPeriodId === 'ALL' ? <Globe size={16} className="text-indigo-500 ml-2"/> : <Filter size={16} className="text-slate-400 ml-2"/>}
                    <select 
                        value={selectedPeriodId}
                        onChange={(e) => setSelectedPeriodId(e.target.value)}
                        className="bg-transparent font-bold text-slate-700 dark:text-white outline-none p-2 min-w-[250px]"
                    >
                        <option value="ALL">{t('hybPer')}</option>
                        <hr />
                        {periods.map(p => (
                            <option key={p.id} value={p.id}>{p.name} ({p.status})</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* MAIN LIST */}
            <div className="grid grid-cols-1 gap-6">
                {loading ? <div className="text-center p-10 text-slate-400 flex flex-col items-center gap-2"><Loader2 className="animate-spin"/> Loading archives...</div> : 
                 archives.length === 0 ? (
                    <div className="text-center p-10 bg-slate-50 dark:bg-slate-800 rounded-xl border border-dashed border-slate-300 text-slate-500">
                        Tidak ada arsip ditemukan. Coba simpan hasil simulasi baru.
                    </div>
                 ) : 
                 archives.map((item) => {
                    const isGold = item.type === 'COMPARISON';
                    const isSelected = selectedIds.includes(item.id);

                    return (
                        <div key={item.id} className={`rounded-xl shadow-sm border overflow-hidden transition-all duration-300 relative group
                                ${isGold 
                                    ? 'bg-gradient-to-br from-amber-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/10 border-amber-200 dark:border-amber-800' 
                                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-300'}
                                ${isSelected ? 'ring-2 ring-indigo-500 transform scale-[1.01]' : ''}
                            `}
                        >
                            {!isGold && (
                                <div className="absolute top-4 right-14 z-10 animate-fade-in">
                                    <input type="checkbox" checked={isSelected} onChange={() => toggleSelection(item.id)} className="w-5 h-5 rounded border-slate-300 text-indigo-600 cursor-pointer accent-indigo-600"/>
                                </div>
                            )}

                            {/* CARD HEADER */}
                            <div onClick={() => setExpandedId(expandedId === item.id ? null : item.id)} className="p-5 flex justify-between items-center cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-full shadow-sm ${isGold ? 'bg-amber-100 text-amber-600' : 'bg-indigo-50 text-indigo-600'}`}>
                                        {isGold ? <Sparkles size={24}/> : <CheckCircle size={24} />}
                                    </div>
                                    <div>
                                        <h3 className={`font-bold text-lg flex items-center gap-2 ${isGold ? 'text-amber-900 dark:text-amber-100' : 'text-slate-800 dark:text-white'}`}>
                                            {item.name}
                                            {isGold && <span className="text-[10px] bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full border border-amber-300 shadow-sm">GOLD RECORD</span>}
                                        </h3>
                                        <div className="text-sm text-slate-500 flex flex-wrap items-center gap-2 mt-1">
                                            <span className="bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-xs font-bold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600">
                                                {getPeriodName(item.periodId)}
                                            </span>
                                            <span className="flex items-center gap-1 text-xs">
                                                <Calendar size={12}/> {new Date(item.savedAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2 items-center">
                                    <button onClick={(e) => handleDelete(item.id, e)} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition"><Trash2 size={18}/></button>
                                    <div className={`text-slate-400 transition-transform duration-300 ${expandedId === item.id ? 'rotate-180' : ''}`}><ChevronDown size={20}/></div>
                                </div>
                            </div>

                            {/* DETAIL CONTENT */}
                            {expandedId === item.id && (
                                <div className="p-6 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30 animate-slide-down">
                                    {isGold ? (
                                        // --- DETAIL EMAS LENGKAP ---
                                        <div className="space-y-6">
                                            
                                            {/* 1. VISUALISASI CHART */}
                                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                                <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-6 border border-amber-100 dark:border-slate-700 shadow-sm">
                                                    <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-4 text-center text-xs uppercase tracking-wider">Perbandingan Skor Pemenang</h3>
                                                    <div className="h-64 w-full">
                                                        <ResponsiveContainer width="100%" height="100%">
                                                            <BarChart data={getSavedChartData(item.summaryData)} margin={{top: 10, bottom: 0}}>
                                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/>
                                                                <XAxis dataKey="name" tick={{fontSize: 11, fill:'#64748b'}} interval={0} />
                                                                <YAxis domain={[0, 1]} tick={{fontSize: 11, fill:'#64748b'}} />
                                                                <RechartsTooltip cursor={{fill: 'rgba(251, 191, 36, 0.1)'}} contentStyle={{borderRadius: '12px', border: 'none', backgroundColor: '#1e293b', color: '#fff'}}/>
                                                                <Bar dataKey="score" name="Skor V" fill="#f59e0b" radius={[6,6,0,0]} barSize={40}>
                                                                    {item.summaryData.map((_, i) => <Cell key={i} fill={['#f59e0b', '#10b981', '#6366f1', '#ec4899'][i % 4]} />)}
                                                                </Bar>
                                                            </BarChart>
                                                        </ResponsiveContainer>
                                                    </div>
                                                </div>

                                                <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/10 rounded-2xl p-6 border border-amber-200 dark:border-amber-800 flex flex-col justify-center">
                                                    <div className="mb-6">
                                                        <div className="text-sm text-amber-700 dark:text-amber-300 mb-1">Gap Skor</div>
                                                        <div className="text-4xl font-bold text-amber-600 dark:text-amber-400">{getScoreGap(getSavedChartData(item.summaryData))}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-sm text-amber-700 dark:text-amber-300 mb-2">Best Scenario:</div>
                                                        {(() => {
                                                            const data = getSavedChartData(item.summaryData);
                                                            const best = data.reduce((prev, current) => (prev.score > current.score) ? prev : current, data[0]);
                                                            return (
                                                                <div className="bg-white/80 dark:bg-slate-800/80 p-3 rounded-xl shadow-sm border border-amber-200 dark:border-slate-600 backdrop-blur-sm">
                                                                    <div className="flex items-center gap-2 mb-1">
                                                                        <Trophy className="text-yellow-500" size={16}/>
                                                                        <span className="font-bold text-slate-800 dark:text-white text-sm">{best.name}</span>
                                                                    </div>
                                                                    <div className="text-indigo-600 font-bold text-sm">{best.winner}</div>
                                                                </div>
                                                            )
                                                        })()}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* 2. CARD RINGKASAN (ISOLATED HOVER & FULL GRADIENT) */}
                                            <div>
                                                <h4 className="font-bold text-sm text-amber-700 dark:text-amber-400 mb-4 uppercase tracking-wider flex items-center gap-2">
                                                    <BarChart2 size={16}/> Detail Head-to-Head
                                                </h4>
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                    {item.summaryData.map((sum, idx) => (
                                                        <div 
                                                            key={idx} 
                                                            className="group/card relative rounded-xl overflow-hidden shadow-sm transition-all duration-300 hover:-translate-y-1 transform cursor-default"
                                                        >
                                                            {/* BACKGROUNDS */}
                                                            <div className="absolute inset-0 bg-white dark:bg-slate-800 transition-opacity duration-300 group-hover/card:opacity-0"></div>
                                                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 animate-gradient-xy opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"></div>

                                                            {/* CONTENT */}
                                                            <div className="relative z-10 p-5 h-full flex flex-col justify-between border border-slate-200 dark:border-slate-700 group-hover/card:border-transparent rounded-xl">
                                                                <div>
                                                                    <div className="text-xs font-bold text-slate-400 group-hover/card:text-indigo-100 uppercase mb-2 transition-colors">
                                                                        {sum.sourceName}
                                                                    </div>
                                                                    <div className="flex justify-between items-end">
                                                                        <div>
                                                                            <div className="text-xs text-slate-500 group-hover/card:text-indigo-100/80 transition-colors">Pemenang:</div>
                                                                            <div className="font-bold text-slate-800 dark:text-white text-lg flex items-center gap-1 group-hover/card:text-white transition-colors">
                                                                                <Award size={18} className="text-yellow-500 group-hover/card:text-yellow-300"/> 
                                                                                {sum.winnerName}
                                                                            </div>
                                                                        </div>
                                                                        <div className="text-right">
                                                                            <div className="text-2xl font-mono font-bold text-slate-700 dark:text-slate-200 group-hover/card:text-white transition-colors">
                                                                                {sum.winnerScore.toFixed(3)}
                                                                            </div>
                                                                            <div className="text-[10px] text-slate-400 group-hover/card:text-indigo-100/80 transition-colors">Skor V</div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 group-hover/card:border-white/20 flex justify-between items-center text-xs transition-colors">
                                                                    <span className="text-slate-500 group-hover/card:text-indigo-100/80 transition-colors">Estimasi Biaya:</span>
                                                                    <span className="font-bold font-mono text-green-600 group-hover/card:text-green-300 transition-colors bg-green-50 dark:bg-green-900/30 group-hover/card:bg-white/10 px-2 py-0.5 rounded">
                                                                        {formatMoney(sum.price)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        // --- DETAIL PUTIH (TABLE) ---
                                        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                                            <table className="w-full text-sm text-left bg-white dark:bg-slate-800">
                                                <thead className="bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300">
                                                    <tr>
                                                        <th className="p-3 w-10 text-center">#</th>
                                                        <th className="p-3">SaaS / Tier</th>
                                                        <th className="p-3 text-right">Harga</th>
                                                        <th className="p-3 text-right">Nilai V</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                                    {item.data.topRanking.map(rank => (
                                                        <tr key={rank.uniqueId} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                                            <td className="p-3 text-center font-bold text-slate-500">{rank.rank}</td>
                                                            <td className="p-3 font-medium text-slate-700 dark:text-slate-200">{rank.name} <span className="text-xs text-slate-400 block sm:inline">({rank.tierName})</span></td>
                                                            <td className="p-3 text-right font-mono text-slate-600 dark:text-slate-400">{formatMoney(rank.price)}</td>
                                                            <td className="p-3 text-right font-bold text-indigo-600 dark:text-indigo-400">{rank.v.toFixed(4)}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                 })
                }
            </div>

            {/* TOMBOL FUSION MELAYANG */}
            {selectedIds.length >= 2 && (
                <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 animate-bounce-in">
                    <button onClick={handleStartCompare} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-full shadow-2xl shadow-indigo-500/40 font-bold flex items-center gap-3 transition transform hover:scale-105 active:scale-95">
                        <Zap size={24} className="fill-current text-yellow-300 animate-pulse"/> BANDINGKAN ({selectedIds.length}) <ArrowRight size={20} />
                    </button>
                </div>
            )}

            {/* MODAL FUSION POPUP (PORTAL VERSION) */}
            {isCompareModalOpen && (
                <ModalPortal>
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto animate-scale-up border border-slate-200 dark:border-slate-700">
                        <div className="p-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex justify-between items-center rounded-t-2xl sticky top-0 z-10">
                            <div>
                                <h2 className="text-2xl font-bold flex items-center gap-2"><BarChart2/> Comparement Analysis Result</h2>
                                <p className="text-indigo-100 text-sm opacity-90">Membandingkan {selectedIds.length} skenario keputusan.</p>
                            </div>
                            <button onClick={() => setIsCompareModalOpen(false)} className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition"><X size={20}/></button>
                        </div>

                        <div className="p-8 space-y-8">
                            <div className="relative">
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Judul Arsip</label>
                                <input type="text" value={compareTitle} onChange={e => setCompareTitle(e.target.value)} placeholder="Contoh: Analisis Q1 vs Q3..." className="w-full text-2xl font-bold p-2 border-b-2 border-slate-200 dark:border-slate-700 focus:border-indigo-500 bg-transparent outline-none transition-colors" autoFocus />
                            </div>
                            
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                {/* ... Chart & Insight sama seperti sebelumnya ... */}
                                <div className="lg:col-span-2 bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
                                    <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-4 text-center text-sm uppercase tracking-wider">Perbandingan Skor Pemenang</h3>
                                    <div className="h-72 w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={getChartData()} margin={{top: 10, bottom: 0}}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/>
                                                <XAxis dataKey="name" tick={{fontSize: 11, fill:'#64748b'}} interval={0} />
                                                <YAxis domain={[0, 1]} tick={{fontSize: 11, fill:'#64748b'}} />
                                                <RechartsTooltip cursor={{fill: 'rgba(99, 102, 241, 0.1)'}} contentStyle={{borderRadius: '12px', border: 'none', backgroundColor: '#1e293b', color: '#fff'}} />
                                                <Legend />
                                                <Bar dataKey="score" name="Skor V" fill="#6366f1" radius={[6,6,0,0]} barSize={50}>
                                                    {getChartData().map((_, i) => <Cell key={i} fill={['#6366f1', '#10b981', '#f59e0b', '#ec4899'][i % 4]} />)}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl p-6 border border-indigo-100 dark:border-indigo-800 flex flex-col justify-center">
                                    <div className="mb-6">
                                        <div className="text-sm text-indigo-600 dark:text-indigo-300 mb-1">Gap Skor (Max - Min)</div>
                                        <div className="text-4xl font-bold text-indigo-700 dark:text-indigo-400">{getScoreGap(getChartData())}</div>
                                        <div className="text-xs text-indigo-400 dark:text-indigo-300 mt-1">Selisih performa antar skenario</div>
                                    </div>
                                    <div>
                                        <div className="text-sm text-indigo-600 dark:text-indigo-300 mb-2">Pemenang Tertinggi:</div>
                                        {(() => {
                                            const data = getChartData();
                                            const best = data.reduce((prev, current) => (prev.score > current.score) ? prev : current, data[0]);
                                            return (
                                                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-indigo-100 dark:border-slate-700">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Award className="text-yellow-500" size={18}/>
                                                        <span className="font-bold text-slate-800 dark:text-white">{best.name}</span>
                                                    </div>
                                                    <div className="text-indigo-600 font-bold">{best.winner}</div>
                                                </div>
                                            )
                                        })()}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4 className="font-bold text-sm text-slate-500 mb-3">DETAIL DATA PERBANDINGAN</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {getChartData().map((data, idx) => (
                                        // --- FIX HOVER ISOLATION DI MODAL JUGA ---
                                        <div 
                                            key={idx} 
                                            className="group/card relative rounded-xl overflow-hidden shadow-sm transition-all duration-300 hover:-translate-y-1 transform cursor-default"
                                        >
                                            <div className="absolute inset-0 bg-white dark:bg-slate-800 transition-opacity duration-300 group-hover/card:opacity-0"></div>
                                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 animate-gradient-xy opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"></div>
                                            <div className="relative z-10 p-5 h-full flex flex-col justify-between border border-slate-200 dark:border-slate-700 group-hover/card:border-transparent rounded-xl">
                                                <div>
                                                    <div className="text-xs font-bold text-slate-400 group-hover/card:text-indigo-100 uppercase mb-2 transition-colors">{data.name}</div>
                                                    <div className="flex justify-between items-center mb-2">
                                                        <div className="font-bold text-slate-800 dark:text-white text-lg">{data.winner}</div>
                                                        <span className="text-xs bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded text-slate-500">{data.tier}</span>
                                                    </div>
                                                    <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-700">
                                                        <span className="font-mono text-xs font-bold text-green-600 group-hover/card:text-green-300 transition-colors bg-green-50 dark:bg-green-900/30 group-hover/card:bg-white/10 px-2 py-0.5 rounded">{formatMoney(data.price)}</span>
                                                        <span className="font-mono text-sm font-bold text-indigo-600 group-hover/card:text-white transition-colors">V: {data.score.toFixed(4)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-3 bg-slate-50 dark:bg-slate-800 rounded-b-2xl sticky bottom-0">
                            <button onClick={() => setIsCompareModalOpen(false)} className="px-6 py-3 text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition">Batal</button>
                            <button onClick={handleSaveComparison} className="px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl font-bold shadow-lg shadow-orange-200 dark:shadow-none flex items-center gap-2 transition transform hover:-translate-y-1">
                                <Save size={20} /> Simpan Perbandingan
                            </button>
                        </div>
                    </div>
                </ModalPortal>
            )}
        </div>
    );
}