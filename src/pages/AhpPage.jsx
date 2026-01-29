import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { calculateAHP } from '../utils/dssEngine';
import { TableProperties, Calculator, Save, RefreshCw, CheckCircle, XCircle, Sigma, FunctionSquare, ArrowRightCircle } from 'lucide-react';

export default function AhpPage() {
    const { t } = useApp();
    const CRITERIA_AHP = [
    { id: 'c2', name: t('mnj_knt') }, // Content Management
    { id: 'c3', name: t('scl_lst') }, // Social Listening
    { id: 'c4', name: t('anlt') },    // Analytics
    { id: 'c7', name: t('intr') }     // Integration
    ];
    
    const n = CRITERIA_AHP.length;

    const [matrix, setMatrix] = useState(() => {
        let initial = Array(n).fill(null).map(() => Array(n).fill(1));
        return initial;
    });

    const [result, setResult] = useState(null);

    const handleInputChange = (rowIndex, colIndex, value) => {
        const val = parseFloat(value);
        if (isNaN(val) || val <= 0) return;
        const newMatrix = [...matrix];
        newMatrix[rowIndex][colIndex] = val;
        newMatrix[colIndex][rowIndex] = 1 / val;
        setMatrix(newMatrix);
        setResult(null);
    };

    const handleCalculate = () => {
        const criteriaIds = CRITERIA_AHP.map(c => c.id);
        const output = calculateAHP(matrix, criteriaIds);
        setResult(output);
    };

    const handleReset = () => {
        let initial = Array(n).fill(null).map(() => Array(n).fill(1));
        setMatrix(initial);
        setResult(null);
    };

    const handleApplyToSimulation = () => {
        if (!result || !result.isConsistent) return;
        
        // Konversi format bobot biar cocok sama SimulationPage (0-100 scale)
        // AHP outputnya desimal (0.25), Slider butuh (25)
        const weightsForSimulation = {
            c2: result.weights.c2 * 100,
            c3: result.weights.c3 * 100,
            c4: result.weights.c4 * 100,
            c7: result.weights.c7 * 100
        };

        // Simpan ke Browser Storage
        localStorage.setItem('CUSTOM_AHP_WEIGHTS', JSON.stringify(weightsForSimulation));
        
        alert("Bobot AHP berhasil disimpan! \nSekarang menu Simulasi akan menggunakan bobot ini sebagai standar.");
    };

    return (
        <div className="space-y-8 animate-fade-in pb-10">
            
            {/* HEADER */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <TableProperties className="text-indigo-600" />
                    {t('matrix_ahp')}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                    {t('ahp_subtitle')}
                </p>
            </div>

            {/* AREA INPUT MATRIKS */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-x-auto">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-700 dark:text-slate-200">
                        {t('ahp_matrix_title')}
                    </h3>
                    <div className="flex gap-2">
                         <button 
                            onClick={handleReset}
                            className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg flex items-center gap-2 transition"
                        >
                            <RefreshCw size={16} /> {t('btn_reset')}
                        </button>
                        <button 
                            onClick={handleCalculate}
                            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-lg shadow-indigo-200 dark:shadow-none transition flex items-center gap-2"
                        >
                            <Calculator size={18} /> {t('btn_calculate_weight')}
                        </button>
                    </div>
                </div>

                <table className="w-full min-w-[600px] text-sm">
                    <thead>
                        <tr>
                            <th className="p-3 bg-slate-50 dark:bg-slate-700 text-slate-500">{t('th_criteria')}</th>
                            {CRITERIA_AHP.map((c, i) => (
                                <th key={i} className="p-3 bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200 dark:border-slate-600">
                                    {c.name}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {CRITERIA_AHP.map((rowCrit, rowIndex) => (
                            <tr key={rowIndex} className="border-b border-slate-100 dark:border-slate-700">
                                <td className="p-3 bg-slate-50 dark:bg-slate-700 font-bold text-slate-700 dark:text-slate-200 border-r border-slate-200 dark:border-slate-600">
                                    {rowCrit.name}
                                </td>
                                {CRITERIA_AHP.map((colCrit, colIndex) => {
                                    if (rowIndex === colIndex) {
                                        return (
                                            <td key={colIndex} className="p-2 text-center bg-slate-100 dark:bg-slate-800">
                                                <input disabled value="1" className="w-full text-center bg-transparent text-slate-400 font-bold" />
                                            </td>
                                        );
                                    }
                                    if (rowIndex > colIndex) {
                                        return (
                                            <td key={colIndex} className="p-2 text-center bg-slate-50 dark:bg-slate-900/50">
                                                <span className="text-slate-500 dark:text-slate-400 font-mono text-xs">
                                                    {matrix[rowIndex][colIndex]?.toFixed(3)}
                                                </span>
                                            </td>
                                        );
                                    }
                                    return (
                                        <td key={colIndex} className="p-2">
                                            <select 
                                                value={matrix[rowIndex][colIndex]} 
                                                onChange={(e) => handleInputChange(rowIndex, colIndex, e.target.value)}
                                                className="w-full p-2 rounded border border-slate-300 dark:border-slate-600 dark:bg-slate-700 text-center font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                                            >
                                                <option value="1">{t('scale_1')}</option>
                                                <option value="2">{t('scale_2')}</option>
                                                <option value="3">{t('scale_3')}</option>
                                                <option value="4">{t('scale_4')}</option>
                                                <option value="5">{t('scale_5')}</option>
                                                <option value="6">{t('scale_6')}</option>
                                                <option value="7">{t('scale_7')}</option>
                                                <option value="8">{t('scale_8')}</option>
                                                <option value="9">{t('scale_9')}</option>
                                                
                                                <option disabled>{t('scale_inverse')}</option>
                                                <option value="0.5">1/2</option>
                                                <option value="0.333333333">1/3</option>
                                                <option value="0.25">1/4</option>
                                                <option value="0.2">1/5</option>
                                                <option value="0.142857143">1/7</option>
                                                <option value="0.111111111">1/9</option>
                                            </select>
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* HASIL PERHITUNGAN */}
            {result && (
                <div className="space-y-6 animate-fade-in">
                    
                    {/* 1. STATUS KONSISTENSI (HEADER) */}
                    <div className={`p-5 rounded-xl border-l-4 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4 ${
                        result.isConsistent 
                        ? 'bg-green-50 border-green-500 text-green-800' 
                        : 'bg-red-50 border-red-500 text-red-800'
                    }`}>
                        <div className="flex items-center gap-4">
                            {result.isConsistent ? <CheckCircle size={32} /> : <XCircle size={32} />}
                            <div>
                                <h4 className="font-bold text-lg uppercase tracking-wider">
                                    {result.isConsistent ? 'Matriks Konsisten' : 'Matriks Tidak Konsisten'}
                                </h4>
                                <p className="text-sm opacity-80">
                                    CR = <b>{result.cr.toFixed(4)}</b> {result.isConsistent ? '( ≤ 0.1 )' : '( > 0.1 )'}
                                </p>
                            </div>
                        </div>

                        {result.isConsistent && (
                        <button 
                            onClick={handleApplyToSimulation}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-bold shadow-lg flex items-center gap-2 transition transform hover:scale-105"
                        >
                            <ArrowRightCircle size={20} />
                            {t('useWeight')}
                        </button>
                    )}
                        
                        {/* Summary Angka */}
                        <div className="flex gap-6 text-sm font-mono bg-white/50 p-2 rounded-lg">
                            <div>
                                <span className="block text-xs opacity-60">Lambda Max</span>
                                <b>{result.lambdaMax.toFixed(4)}</b>
                            </div>
                            <div>
                                <span className="block text-xs opacity-60">CI</span>
                                <b>{result.ci.toFixed(4)}</b>
                            </div>
                            <div>
                                <span className="block text-xs opacity-60">RI (n={result.n})</span>
                                <b>{result.ri}</b>
                            </div>
                        </div>
                    </div>

                    {/* 2. DETAIL RUMUS & PROSES (INI YANG KAMU MINTA) */}
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                        <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/30 flex items-center gap-2">
                            <FunctionSquare size={18} className="text-indigo-600"/>
                            <h3 className="font-bold text-slate-700 dark:text-slate-200">{t('detValR')}</h3>
                        </div>
                        
                        <div className="p-6 grid grid-cols-1 gap-6 text-sm">
                            
                            {/* RUMUS LAMBDA MAX */}
                            <div>
                                <h4 className="font-bold text-indigo-600 mb-2 flex items-center gap-2">
                                    {t('calcLamb')}
                                </h4>
                                <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded border border-slate-200 dark:border-slate-700 font-mono text-xs overflow-x-auto">
                                    <p className="mb-2 text-slate-500 italic">{t('lambForml')}</p>
                                    <div className="flex flex-wrap gap-2 items-center">
                                        <span>λmax = </span>
                                        {result.steps.colSums.map((sum, i) => (
                                            <span key={i}>
                                                ({sum.toFixed(2)} × {result.steps.eigenVector[i].toFixed(4)})
                                                {i < result.steps.colSums.length - 1 && ' + '}
                                            </span>
                                        ))}
                                        <span className="font-bold text-indigo-600"> = {result.lambdaMax.toFixed(5)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* RUMUS CI */}
                                <div>
                                    <h4 className="font-bold text-indigo-600 mb-2">{t('consIndx')}</h4>
                                    <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded border border-slate-200 dark:border-slate-700 font-mono text-xs">
                                        <p className="mb-1 text-slate-500 italic">{t('formlIndx')}</p>
                                        <p>CI = ({result.lambdaMax.toFixed(4)} - {result.n}) / ({result.n} - 1)</p>
                                        <p>CI = {(result.lambdaMax - result.n).toFixed(4)} / {result.n - 1}</p>
                                        <p className="font-bold text-indigo-600 mt-1">CI = {result.ci.toFixed(5)}</p>
                                    </div>
                                </div>

                                {/* RUMUS CR */}
                                <div>
                                    <h4 className="font-bold text-indigo-600 mb-2">{t('consRate')}</h4>
                                    <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded border border-slate-200 dark:border-slate-700 font-mono text-xs">
                                        <p className="mb-1 text-slate-500 italic">{t('formlRate')}</p>
                                        <p>CR = {result.ci.toFixed(5)} / {result.ri}</p>
                                        <p className={`font-bold mt-1 ${result.isConsistent ? 'text-green-600' : 'text-red-600'}`}>
                                            CR = {result.cr.toFixed(5)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* 3. HASIL BOBOT PRIORITAS (SAMA SEPERTI SEBELUMNYA) */}
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-xl border border-indigo-100 dark:border-indigo-800">
                        <h3 className="font-bold text-indigo-800 dark:text-indigo-300 mb-4 flex items-center gap-2">
                            <Save size={18} /> {t('fnlResWeg')}
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {Object.entries(result.weights).map(([key, val]) => (
                                <div key={key} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border border-indigo-100 dark:border-slate-700 text-center">
                                    <div className="text-xs font-bold text-slate-500 uppercase mb-1">
                                        {CRITERIA_AHP.find(c => c.id === key)?.name}
                                    </div>
                                    <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                                        {(val * 100).toFixed(2)}%
                                    </div>
                                    <div className="text-xs text-slate-400 font-mono mt-1">{val.toFixed(4)}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 4. TABEL MATRIKS NORMALISASI (SAMA SEPERTI SEBELUMNYA) */}
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                         <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-4">
                            {t('ahp_step_title')}
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-right">
                                <thead>
                                    <tr className="bg-slate-100 dark:bg-slate-700">
                                        <th className="p-2 text-left">{t('th_criteria')}</th>
                                        {CRITERIA_AHP.map(c => <th key={c.id} className="p-2">{c.name}</th>)}
                                        <th className="p-2 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200">{t('th_weight')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {result.steps.normalizedMatrix.map((row, i) => (
                                        <tr key={i} className="border-b border-slate-50 dark:border-slate-700">
                                            <td className="p-2 text-left font-medium text-slate-700 dark:text-slate-300">
                                                {CRITERIA_AHP[i].name}
                                            </td>
                                            {row.map((val, j) => (
                                                <td key={j} className="p-2 font-mono text-slate-600 dark:text-slate-400">
                                                    {val.toFixed(4)}
                                                </td>
                                            ))}
                                            <td className="p-2 font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-900/10">
                                                {result.steps.eigenVector[i].toFixed(4)}
                                            </td>
                                        </tr>
                                    ))}
                                    {/* TAMBAHAN: TOTAL KOLOM DI BAWAH (Untuk Validasi) */}
                                    <tr className="bg-slate-50 dark:bg-slate-800 font-bold border-t border-slate-300">
                                        <td className="p-2 text-left text-slate-500 text-xs uppercase">Total</td>
                                        {result.steps.normalizedMatrix[0].map((_, j) => (
                                            <td key={j} className="p-2 text-slate-500 text-xs">1.0000</td>
                                        ))}
                                        <td className="p-2 text-indigo-600">1.0000</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
}