import React from 'react';
import { useApp } from '../context/AppContext';
import { Table, Info } from 'lucide-react';

export default function MasterRiPage() {
    const { t } = useApp();

    // Data Statis Saaty (1980)
    const RI_DATA = [
        { n: 1, val: 0.00 },
        { n: 2, val: 0.00 },
        { n: 3, val: 0.58 },
        { n: 4, val: 0.90 },
        { n: 5, val: 1.12 },
        { n: 6, val: 1.24 },
        { n: 7, val: 1.32 },
        { n: 8, val: 1.41 },
        { n: 9, val: 1.45 },
        { n: 10, val: 1.49 },
        { n: 11, val: 1.51 },
        { n: 12, val: 1.48 },
        { n: 13, val: 1.56 },
        { n: 14, val: 1.57 },
        { n: 15, val: 1.59 }
    ];

    return (
        <div className="space-y-6 animate-fade-in pb-20">
            
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Table className="text-indigo-600" />
                        {t('ri_title')}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('ri_subtitle')}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* KARTU INFO */}
                <div className="md:col-span-1">
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-xl border border-indigo-100 dark:border-indigo-800 sticky top-24">
                        <h3 className="font-bold text-indigo-800 dark:text-indigo-300 mb-3 flex items-center gap-2">
                            <Info size={20}/> {t('infAca')}
                        </h3>
                        <p className="text-sm text-indigo-700 dark:text-indigo-200 leading-relaxed text-justify">
                            {t('ri_desc')}
                        </p>
                        <div className="mt-4 pt-4 border-t border-indigo-200 dark:border-indigo-700 text-xs text-indigo-500 dark:text-indigo-400 font-mono">
                            Source: Thomas L. Saaty, "The Analytic Hierarchy Process" (1980).
                        </div>
                    </div>
                </div>

                {/* TABEL DATA */}
                <div className="md:col-span-2">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 uppercase font-bold">
                                <tr>
                                    <th className="p-4 text-center border-r border-slate-200 dark:border-slate-600">{t('lbl_n')}</th>
                                    <th className="p-4 text-center">{t('lbl_value')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                {RI_DATA.map((item) => (
                                    <tr key={item.n} className={`hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors ${item.n === 4 ? 'bg-yellow-50 dark:bg-yellow-900/10' : ''}`}>
                                        <td className="p-4 text-center font-bold text-slate-700 dark:text-slate-200 border-r border-slate-100 dark:border-slate-700">
                                            {item.n}
                                        </td>
                                        <td className="p-4 text-center font-mono text-indigo-600 dark:text-indigo-400 font-bold">
                                            {item.val.toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {/* Catatan Kaki: Highlight n=4 */}
                    <div className="mt-2 text-center text-xs text-slate-400">
                        *Highlight (n=4) adalah konfigurasi yang digunakan dalam project ini.
                    </div>
                </div>

            </div>
        </div>
    );
}