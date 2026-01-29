import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { calculateTOPSIS } from '../utils/dssEngine';
import { getSaasData } from '../services/saasService';
// import { getActivePeriod, savePeriodResult } from '../services/periodService';
import { getActivePeriod, saveAssessment } from '../services/periodService';
import { Calculator, Eye, EyeOff, Play, TrendingUp, DollarSign, Database, Sliders, RefreshCcw, Save, Calendar, CheckCircle } from 'lucide-react';

// --- KONFIGURASI BOBOT DEFAULT (REKOMENDASI PAKAR - HASIL AHP) ---
// Skala 0-100 agar mudah dibaca di slider
const DEFAULT_WEIGHTS = { 
    c2: 25.5, // Manajemen Konten
    c3: 49.5, // Listening (Prioritas Utama)
    c4: 18.7, // Analitik
    c7: 6.3   // Integrasi
};

export default function SimulationPage() {
  const { t, formatMoney, currency, EXCHANGE_RATE } = useApp();
  
  // State Data
  const [saasList, setSaasList] = useState([]);
  const [activePeriod, setActivePeriod] = useState(null); // State Periode Aktif
  const [isDataLoading, setIsDataLoading] = useState(true);

  // State Input
  const [budgetInput, setBudgetInput] = useState(500); 
  const [displayBudget, setDisplayBudget] = useState("500");
  const [weights, setWeights] = useState(() => {
      // Cek apakah user pernah kirim bobot dari menu AHP?
      const savedAhp = localStorage.getItem('CUSTOM_AHP_WEIGHTS');
      if (savedAhp) {
          return JSON.parse(savedAhp); // Pakai Bobot AHP User
      }
      return DEFAULT_WEIGHTS; // Pakai Bobot Pakar (Default)
  });
  
  // State Hasil
  const [results, setResults] = useState(null);
  const [showSteps, setShowSteps] = useState(false);
  const [isSaving, setIsSaving] = useState(false); // Loading state simpan

  // --- 1. LOAD DATA & PERIODE AKTIF DARI FIREBASE ---
    useEffect(() => {
    const init = async () => {
        try {
            const [dataSaaS, period] = await Promise.all([
                getSaasData(),
                getActivePeriod()
            ]);
            setSaasList(dataSaaS);
            setActivePeriod(period);
        } catch (error) {
            console.error("Gagal load data", error);
        } finally {
            setIsDataLoading(false);
        }
    };
    init();
  }, []);

  // --- 2. LOGIC KALKULASI REAL-TIME (CORE ENGINE) ---
  // Menggunakan useCallback agar efisien & tidak loop infinite
  const runSimulation = useCallback(() => {
    // Jangan hitung kalau data belum siap
    if (saasList.length === 0) return;

    // A. Normalisasi Bobot Slider (Total harus 1 / 100%)
    const totalWeight = weights.c2 + weights.c3 + weights.c4 + weights.c7;
    // Cegah pembagian dengan nol
    const safeTotal = totalWeight === 0 ? 1 : totalWeight; 
    
    const normalizedWeights = {
        c2: weights.c2 / safeTotal,
        c3: weights.c3 / safeTotal,
        c4: weights.c4 / safeTotal,
        c7: weights.c7 / safeTotal
    };

    // B. Konversi Budget (IDR ke USD jika perlu)
    let budgetInUSD = budgetInput;
    if (currency === 'IDR') {
        budgetInUSD = budgetInput / EXCHANGE_RATE; 
    }

    // C. Panggil Engine TOPSIS (Logic Global Calculation)
    const output = calculateTOPSIS(saasList, normalizedWeights, budgetInUSD);
    setResults(output);

  }, [saasList, weights, budgetInput, currency, EXCHANGE_RATE]);

  // Trigger kalkulasi setiap kali Data, Bobot, atau Budget berubah
  useEffect(() => {
    runSimulation();
  }, [runSimulation]);

  // --- HANDLER SIMPAN KEPUTUSAN (BARU) ---
  const handleSaveResult = async () => {
    if (!activePeriod) {
        alert("Tidak ada Periode Aktif! Silakan buat periode baru di menu 'Periode' terlebih dahulu.");
        return;
    }
    if (!results || results.ranked.length === 0) {
        alert("Tidak ada hasil ranking untuk disimpan.");
        return;
    }

    if (!confirm(`Simpan hasil simulasi ini ke periode "${activePeriod.name}"? \n\nData ranking saat ini akan dikunci sebagai keputusan final.`)) return;

    // 1. Minta Judul Skenario
    const title = prompt("Beri Nama untuk Penilaian ini (Contoh: Skenario Budget Minim):");
    if (!title) return; // Batal kalau kosong

    setIsSaving(true);
    try {
        const snapshotData = {
            config: {
                budgetLimit: budgetInput,
                currency: currency,
                weights: weights
            },
            topRanking: results.ranked.slice(0, 5) 
        };

        // 2. Simpan sebagai Arsip Baru
        await saveAssessment(activePeriod.id, title, snapshotData);
        alert("Berhasil disimpan ke History!");
    } catch (error) {
        alert("Gagal: " + error.message);
    } finally {
        setIsSaving(false);
    }
  };

  // --- HANDLERS (LOGIC INPUT & SLIDER) ---
  
  // 1. Handle Budget Input (Auto Separator)
  // LOGIC INPUT BUDGET CERDAS (DENGAN CURSOR MEMORY) ---
  const handleBudgetChange = (e) => {
    const input = e.target;
    const rawString = input.value;
    
    // A. CEK POSISI KURSOR SAAT INI
    // Kita hitung: Ada berapa angka murni (digit) di sebelah kiri kursor?
    const cursorStart = input.selectionStart;
    const textBeforeCursor = rawString.substring(0, cursorStart);
    const digitsBeforeCursor = textBeforeCursor.replace(/\D/g, '').length; // Hitung digitnya saja

    // B. BERSIHKAN & FORMAT VALUE
    const cleanValue = rawString.replace(/\D/g, ''); 

    // Jika kosong
    if (cleanValue === '') {
        setBudgetInput(0);
        setDisplayBudget("");
        return;
    }

    // Parse & Format
    const numericValue = parseInt(cleanValue, 10);
    setBudgetInput(numericValue);

    const locale = currency === 'IDR' ? 'id-ID' : 'en-US';
    const formattedValue = numericValue.toLocaleString(locale);
    
    // Update Tampilan
    setDisplayBudget(formattedValue);

    // C. KEMBALIKAN POSISI KURSOR (RESTORING)
    // Kita harus menunggu React selesai render ulang tampilan baru (formattedValue)
    // baru kita set posisi kursornya. Kita pakai requestAnimationFrame untuk ini.
    window.requestAnimationFrame(() => {
        let newCursorPos = 0;
        let digitsEncountered = 0;
        
        // Loop string baru yang sudah diformat (misal "1.200.000")
        // Kita cari posisi index dimana jumlah digit-nya match dengan digitsBeforeCursor
        for (let i = 0; i < formattedValue.length; i++) {
            // Jika karakter ini adalah angka
            if (/\d/.test(formattedValue[i])) {
                digitsEncountered++;
            }
            
            // Jika jumlah digit sudah sama dengan posisi sebelumnya, stop di sini
            if (digitsEncountered === digitsBeforeCursor) {
                newCursorPos = i + 1; // Posisi kursor tepat setelah angka tersebut
                break;
            }
        }

        // Edge case: Jika kursor di awal banget
        if (digitsBeforeCursor === 0) newCursorPos = 0;

        // Set kursor ke posisi yang benar
        if (input) {
            input.setSelectionRange(newCursorPos, newCursorPos);
        }
    });
  };

  // 2. Handle Slider Geser
  const handleSliderChange = (key, val) => {
    setWeights(prev => ({ ...prev, [key]: parseInt(val) }));
  };

  // 3. Reset Bobot ke Default AHP
  const resetWeights = () => {
      const savedAhp = localStorage.getItem('CUSTOM_AHP_WEIGHTS');
    if (savedAhp) {
          // Tawarkan pilihan ke user
          const choice = confirm("Pilih mode reset:\n\n[OK] = Reset ke Bobot Default Pakar\n[Cancel] = Reset ke Bobot AHP Terakhir Anda");
          
          if (choice) {
              // PILIHAN A: Reset ke Default Total (Hapus AHP custom dari memori)
              localStorage.removeItem('CUSTOM_AHP_WEIGHTS'); // <--- INI KUNCINYA
              setWeights(DEFAULT_WEIGHTS);
              alert("Bobot dikembalikan ke Default Pakar.");
          } else {
              // PILIHAN B: Reset ke AHP (Jangan hapus storage)
              setWeights(JSON.parse(savedAhp));
          }
      } else {
          // Jika tidak ada data AHP, langsung reset ke default
          setWeights(DEFAULT_WEIGHTS);
      }
  };

  // 4. Reset Input Saat Ganti Mata Uang
  useEffect(() => {
    let defaultVal = currency === 'IDR' ? 500000 : 300;
    setBudgetInput(defaultVal);
    const locale = currency === 'IDR' ? 'id-ID' : 'en-US';
    setDisplayBudget(defaultVal.toLocaleString(locale));
  }, [currency]);

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      
      {/* HEADER PAGE */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Calculator className="text-indigo-600" />
                {t('sim_title')}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('sim_subtitle')}</p>
        </div>

        {/* INDIKATOR PERIODE AKTIF */}
        <div className="flex items-center gap-3">
            {activePeriod ? (
                <div className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg border border-green-200 shadow-sm">
                    <Calendar size={16} />
                    <div className="text-xs">
                        <span className="block font-bold uppercase tracking-wider text-[10px] opacity-70">Periode Aktif</span>
                        <span className="font-bold">{activePeriod.name}</span>
                    </div>
                </div>
            ) : (
                <div className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg border border-red-200 shadow-sm animate-pulse">
                    <Calendar size={16} />
                    <span className="text-xs font-bold">Tidak Ada Periode Aktif</span>
                </div>
            )}
            
            <div className="flex items-center gap-2 text-xs font-medium px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-slate-500 dark:text-slate-300">
                <Database size={14} /> Data: {saasList.length} SaaS
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* PANEL KIRI: KONTROL (FILTER & SLIDER) */}
        <div className="lg:col-span-1 space-y-6">
            
            {/* 1. FILTER HARD CONSTRAINT (BUDGET) */}
            <div className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
                    <DollarSign size={16} /> Filter (Hard)
                </h3>
                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">{t('filter_budget')} ({currency})</label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                            {currency === 'IDR' ? 'Rp' : '$'}
                        </span>
                        <input 
                            type="text" 
                            value={displayBudget}
                            onChange={handleBudgetChange}
                            className="w-full pl-8 pr-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-slate-800 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm"
                        />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2 italic">{t('filter_budget_desc')}</p>
                </div>
            </div>

            {/* 2. SLIDER SOFT CONSTRAINT (PREFERENSI) */}
            <div className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2 text-sm uppercase tracking-wider">
                        <Sliders size={16} /> {t('prefer')}
                    </h3>
                    <button onClick={resetWeights} title="Reset ke Default" className="text-xs bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 p-1.5 rounded text-slate-500 transition flex items-center gap-1">
                        <RefreshCcw size={12}/> Reset
                    </button>
                </div>
                
                <div className="space-y-5">
                    {/* C3: LISTENING (RAJA - DEFAULT PALING BESAR) */}
                    <SliderItem 
                        label={t('scl_lst')} code="C3" val={weights.c3} color="accent-indigo-500"
                        onChange={(v) => handleSliderChange('c3', v)} 
                    />
                    {/* C2: KONTEN */}
                    <SliderItem 
                        label={t('mnj_knt')} code="C2" val={weights.c2} color="accent-blue-500"
                        onChange={(v) => handleSliderChange('c2', v)} 
                    />
                    {/* C4: ANALITIK */}
                    <SliderItem 
                        label={t('anlt')} code="C4" val={weights.c4} color="accent-yellow-500"
                        onChange={(v) => handleSliderChange('c4', v)} 
                    />
                    {/* C7: INTEGRASI */}
                    <SliderItem 
                        label={t('intr')} code="C7" val={weights.c7} color="accent-purple-500"
                        onChange={(v) => handleSliderChange('c7', v)} 
                    />
                </div>
                
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 text-[10px] text-slate-400 text-center">
                    {t('sliderNote')}
                </div>
            </div>
        </div>

        {/* PANEL KANAN: HASIL RANKING */}
        <div className="lg:col-span-2 space-y-6">
            
            {results && results.ranked.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center">
                    <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-full mb-4">
                        <DollarSign className="text-red-500" size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">{t('no_data_title')}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-xs">{t('no_data_desc')}</p>
                </div>
            ) : results ? (
                <>
                    {/* TOP WINNER CARD */}
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-700 rounded-xl p-6 text-white shadow-lg relative overflow-hidden animate-fade-in">
                        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
                        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-2xl font-bold border border-white/30">
                                    #1
                                </div>
                                <div>
                                    <div className="text-xs font-medium text-indigo-100 uppercase tracking-wider mb-1">{t('bestRec')}</div>
                                    <h2 className="text-3xl font-bold leading-none">{results.ranked[0].name}</h2>
                                    <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/20 text-white border border-white/20">
                                        {results.ranked[0].tierName}
                                    </div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-3xl font-bold font-mono">{formatMoney(results.ranked[0].price)}</div>
                                <div className="text-xs text-indigo-100 mt-1">{t('skPref')}: <strong>{results.ranked[0].v.toFixed(4)}</strong></div>
                            </div>
                        </div>
                    </div>

                    {/* TABLE RANKING DENGAN PROGRESS BAR */}
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden animate-fade-in">
                        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800">
                            <h3 className="font-bold text-slate-700 dark:text-slate-200 text-sm">Leaderboard Real-time</h3>
                            <div className="flex gap-2">
                            <button 
                                onClick={() => setShowSteps(!showSteps)}
                                className="text-xs flex items-center gap-1 text-indigo-600 hover:text-indigo-700 font-medium"
                            >
                                {showSteps ? <EyeOff size={14}/> : <Eye size={14}/>} {t('step_by_step')}
                            </button>

                            {/* TOMBOL SIMPAN KEPUTUSAN (FEATURE SNAPSHOT) */}
                            <button 
                                onClick={handleSaveResult}
                                disabled={!activePeriod || isSaving}
                                className={`text-xs flex items-center gap-1 font-bold px-4 py-1.5 rounded shadow-sm transition
                                    ${!activePeriod 
                                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                                        : 'bg-green-600 hover:bg-green-700 text-white'
                                    }`}
                            >
                                {isSaving ? 'Menyimpan...' : <><Save size={14}/> {t('svDec')}</>}
                            </button>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400 uppercase text-xs font-bold">
                                    <tr>
                                        <th className="p-3 text-center w-12">#</th>
                                        <th className="p-3">SaaS / Paket</th>
                                        <th className="p-3 text-right">{t('th_price')}</th>
                                        <th className="p-3 text-right">{t('th_v')}</th>
                                        <th className="p-3 w-32 text-center">Progress</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                    {results.ranked.slice(0, 10).map((item, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors group">
                                            <td className="p-3 text-center font-bold text-slate-600 dark:text-slate-300">{item.rank}</td>
                                            <td className="p-3">
                                                <div className="font-bold text-slate-800 dark:text-white group-hover:text-indigo-600 transition">{item.name}</div>
                                                <div className="text-xs text-slate-400">{item.tierName}</div>
                                            </td>
                                            <td className="p-3 text-right font-mono text-slate-600 dark:text-slate-300">{formatMoney(item.price)}</td>
                                            <td className="p-3 text-right font-bold text-indigo-600">{item.v.toFixed(4)}</td>
                                            <td className="p-3">
                                                <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-1.5 overflow-hidden">
                                                    <div 
                                                        className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500 ease-out" 
                                                        style={{ width: `${(item.v / results.ranked[0].v) * 100}%` }}
                                                    ></div>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                <div className="h-64 flex items-center justify-center text-slate-400 animate-pulse">Menyiapkan data simulasi...</div>
            )}

            {/* DETAIL PERHITUNGAN (STEP BY STEP) */}
            {showSteps && results && results.steps && (
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 animate-fade-in shadow-sm">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2 text-lg">
                        <TrendingUp size={20} className="text-green-500"/> {t('step_by_step')}
                    </h3>
                    <div className="space-y-8">
                        <StepTable title={t('step_1_title')} desc={t('step_1_desc')} Altn={t('Altn')} data={results.steps.matrixR} columns={['c2', 'c3', 'c4', 'c7']} />
                        <StepTable title={t('step_2_title')} desc={t('step_2_desc')} Altn={t('Altn')} data={results.steps.matrixY} columns={['c2', 'c3', 'c4', 'c7']} />
                        
                        {/* IDEAL SOLUTION TABLE */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-green-50 dark:bg-green-900/10 p-4 rounded-lg border border-green-100 dark:border-green-800">
                                <div className="text-xs font-bold text-green-700 dark:text-green-400 mb-2">{t('step_ideal_pos')}</div>
                                <div className="text-xs font-mono text-slate-600 dark:text-slate-300 space-y-1">
                                    {Object.entries(results.steps.ideal.aPlus).map(([k,v]) => <div key={k} className="flex justify-between"><span>{k}:</span> <b>{v.toFixed(4)}</b></div>)}
                                </div>
                            </div>
                            <div className="bg-red-50 dark:bg-red-900/10 p-4 rounded-lg border border-red-100 dark:border-red-800">
                                <div className="text-xs font-bold text-red-700 dark:text-red-400 mb-2">{t('step_ideal_neg')}</div>
                                <div className="text-xs font-mono text-slate-600 dark:text-slate-300 space-y-1">
                                    {Object.entries(results.steps.ideal.aMinus).map(([k,v]) => <div key={k} className="flex justify-between"><span>{k}:</span> <b>{v.toFixed(4)}</b></div>)}
                                </div>
                            </div>
                        </div>

                        <StepTable title={t('step_4_title')} desc={t('step_4_desc')} Altn={t('Altn')} data={results.steps.distance} columns={['dPlus', 'dMinus', 'v']} highlightLastCol />
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}

// --- KOMPONEN KECIL (REUSABLE) ---

// 1. SLIDER ITEM
function SliderItem({ label, code, val, onChange, color }) {
    return (
        <div>
            <div className="flex justify-between items-end mb-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300">{label}</label>
                <div className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-slate-700 px-2 py-0.5 rounded">{val}%</div>
            </div>
            <input 
                type="range" min="0" max="100" value={val} 
                onChange={(e) => onChange(e.target.value)}
                className={`w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer ${color}`}
            />
            <div className="text-[10px] text-slate-400 mt-0.5">{code}</div>
        </div>
    );
}

// 2. STEP TABLE
function StepTable({ title, desc, Altn, data, columns, highlightLastCol = false }) {
    return (
        <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
            <div className="bg-slate-50 dark:bg-slate-700/50 p-3 border-b border-slate-200 dark:border-slate-700">
                <div className="font-bold text-sm text-slate-700 dark:text-slate-200">{title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
            </div>
            <div className="max-h-60 overflow-y-auto custom-scrollbar">
                <table className="w-full text-xs text-right">
                    <thead className="bg-white dark:bg-slate-800 sticky top-0 shadow-sm z-10">
                        <tr>
                            <th className="p-2 text-left bg-white dark:bg-slate-800">{Altn}</th>
                            {columns.map(col => <th key={col} className="p-2 uppercase bg-white dark:bg-slate-800">{col}</th>)}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {data.map((row, i) => (
                            <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                <td className="p-2 text-left font-medium text-slate-700 dark:text-slate-300">
                                    {row.name} <span className="text-slate-400">({row.tier})</span>
                                </td>
                                {columns.map(col => (
                                    <td key={col} className={`p-2 font-mono text-slate-600 dark:text-slate-400 ${highlightLastCol && col === 'v' ? 'font-bold text-indigo-600' : ''}`}>
                                        {row[col]?.toFixed(4)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}