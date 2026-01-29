import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { getSaasData } from '../services/saasService';
import { getPeriods, getAllArchives } from '../services/periodService';
import { getCriteriaData } from '../services/masterService';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, 
    AreaChart, Area, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { 
    LayoutDashboard, Database, Calendar, Trophy, TrendingUp, PieChart as PieIcon, 
    BarChart3, Activity, Zap, Sparkles, Award, ArrowRightLeft, MousePointerClick 
} from 'lucide-react';

// --- STYLES & ANIMATIONS ---
const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const cssStyles = `
  @keyframes gradient-xy {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  .animate-gradient-xy {
    background-size: 200% 200%;
    animation: gradient-xy 6s ease infinite;
  }
  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-5px); }
  }
  .animate-float {
    animation: float 3s ease-in-out infinite;
  }
  @keyframes sparkle {
    0%, 100% { opacity: 0; transform: scale(0); }
    50% { opacity: 1; transform: scale(1); }
  }
  .animate-sparkle {
    animation: sparkle 2s ease-in-out infinite;
  }
`;

// --- COMPONENT: INTERACTIVE STAT CARD (HOVER EFFECT) ---
const StatCard = ({ icon: Icon, title, value, subtext, colorClass }) => (
    <div className="group relative rounded-2xl p-[2px] overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
        {/* Layer 1: Animated Gradient Border (Always Active but hidden by Layer 2 usually) */}
        <div className={`absolute inset-0 bg-gradient-to-r ${colorClass} animate-gradient-xy`}></div>
        
        {/* Layer 2: Content Background (Solid -> Transparent on Hover) */}
        <div className="relative h-full bg-white dark:bg-slate-800 rounded-[14px] p-5 transition-all duration-300 group-hover:bg-opacity-0 dark:group-hover:bg-opacity-0">
            <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 group-hover:bg-white/20 group-hover:text-white transition-colors">
                    <Icon size={24} />
                </div>
                <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 group-hover:text-white/80 transition-colors">{title}</p>
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white group-hover:text-white transition-colors truncate max-w-[180px]" title={value}>
                        {value}
                    </h3>
                    {subtext && <p className="text-xs text-slate-400 group-hover:text-white/60 mt-1">{subtext}</p>}
                </div>
            </div>
        </div>
    </div>
);

// --- COMPONENT: CHAMPION CARD (PERMANENT GLOW) ---
const ChampionCard = ({ winner, score, scenario }) => (
    <div className="relative rounded-2xl p-[2px] overflow-hidden shadow-lg shadow-indigo-500/20">
        {/* Permanent Gradient Loop */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 animate-gradient-xy"></div>
        
        {/* Sparkles (Hiasan) */}
        <div className="absolute top-2 right-4 text-white/70 animate-sparkle" style={{animationDelay: '0s'}}><Sparkles size={12}/></div>
        <div className="absolute bottom-4 left-4 text-white/50 animate-sparkle" style={{animationDelay: '1s'}}><Sparkles size={10}/></div>
        
        {/* Content */}
        <div className="relative h-full bg-slate-900/10 backdrop-blur-sm rounded-[14px] p-6 text-white flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <div className="p-4 rounded-full bg-white/20 shadow-inner animate-float">
                    <Trophy size={28} className="text-yellow-300 drop-shadow-md" />
                </div>
                <div>
                    <p className="text-xs font-bold text-indigo-100 uppercase tracking-wider mb-1">Juara Bertahan</p>
                    <h3 className="text-2xl font-bold leading-none">{winner}</h3>
                    <div className="mt-1 inline-flex items-center gap-1 text-xs bg-white/20 px-2 py-0.5 rounded-full">
                        <Zap size={10} className="text-yellow-300"/> Score: {score}
                    </div>
                </div>
            </div>
            {/* Scenario Badge */}
            <div className="hidden md:block text-right">
                <div className="text-[10px] text-indigo-200">Berdasarkan:</div>
                <div className="text-xs font-medium max-w-[100px] truncate" title={scenario}>{scenario}</div>
            </div>
        </div>
    </div>
);

// --- COMPONENT: CHART SWITCHER ---
const ChartSwitcher = ({ active, onChange, options }) => (
    <div className="flex bg-slate-100 dark:bg-slate-700 rounded-lg p-1 gap-1">
        {options.map((opt) => (
            <button
                key={opt.key}
                onClick={() => onChange(opt.key)}
                className={`p-1.5 rounded-md transition-all ${
                    active === opt.key 
                    ? 'bg-white dark:bg-slate-600 text-indigo-600 dark:text-indigo-400 shadow-sm' 
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                }`}
                title={opt.label}
            >
                {opt.icon}
            </button>
        ))}
    </div>
);

export default function DashboardPage() {
    const { t } = useApp();
    
    // --- STATE ---
    const [loading, setLoading] = useState(true);
    const [saasList, setSaasList] = useState([]);
    const [periods, setPeriods] = useState([]);
    const [archives, setArchives] = useState([]); 
    const [criteria, setCriteria] = useState([]);
    const [selectedPeriodId, setSelectedPeriodId] = useState('latest');

    // Chart States (Untuk Switcher)
    const [rankChartType, setRankChartType] = useState('bar');
    const [trendChartType, setTrendChartType] = useState('area');

    // --- 1. LOAD DATA ---
    useEffect(() => {
        const loadAll = async () => {
            try {
                const [dSaas, dPeriods, dArchives, dCriteria] = await Promise.all([
                    getSaasData(),
                    getPeriods(),
                    getAllArchives(), 
                    getCriteriaData()
                ]);
                setSaasList(dSaas);
                setPeriods(dPeriods);
                setArchives(dArchives);
                setCriteria(dCriteria);
            } catch (error) {
                console.error("Dashboard Load Error:", error);
            } finally {
                setLoading(false);
            }
        };
        loadAll();
    }, []);

    // --- 2. DATA PROCESSING ---
    
    // A. Statistik Kartu Atas
    const stats = useMemo(() => {
        const activePeriod = periods.find(p => p.isActive);
        const assessmentArchives = archives.filter(a => a.type === 'ASSESSMENT' && a.data?.topRanking?.length > 0);
        const latestArchive = assessmentArchives.sort((a,b) => new Date(b.savedAt) - new Date(a.savedAt))[0];
        const lastWinner = latestArchive ? latestArchive.data.topRanking[0] : null;

        return {
            totalSaas: saasList.length,
            activePeriodName: activePeriod ? activePeriod.name : '-',
            winnerName: lastWinner ? lastWinner.name : '-',
            winnerScore: lastWinner ? lastWinner.v.toFixed(4) : '',
            lastScenario: latestArchive ? latestArchive.name : '-'
        };
    }, [saasList, periods, archives]);

    // B. Gold Archives (Fusion)
    const goldArchives = useMemo(() => {
        return archives
            .filter(a => a.type === 'COMPARISON')
            .sort((a,b) => new Date(b.savedAt) - new Date(a.savedAt))
            .slice(0, 3); // Ambil 3 terbaru saja
    }, [archives]);

    // C. Data Grafik Ranking
    const rankingChartData = useMemo(() => {
        if (archives.length === 0) return [];
        let targetArchive = null;
        const validArchives = archives.filter(a => a.type === 'ASSESSMENT' && a.data?.topRanking);

        if (selectedPeriodId === 'latest') {
            targetArchive = validArchives.sort((a,b) => new Date(b.savedAt) - new Date(a.savedAt))[0];
        } else {
            const periodArchives = validArchives.filter(a => a.periodId === selectedPeriodId);
            targetArchive = periodArchives.sort((a,b) => new Date(b.savedAt) - new Date(a.savedAt))[0];
        }

        if (!targetArchive) return [];
        return targetArchive.data.topRanking.slice(0, 5).map(item => ({
            name: item.name,
            score: parseFloat(item.v.toFixed(4)), 
            tier: item.tierName
        }));
    }, [archives, selectedPeriodId]);

    // D. Data Grafik Tren
    const trendChartData = useMemo(() => {
        const history = archives
            .filter(a => a.type === 'ASSESSMENT' && a.data?.topRanking)
            .sort((a, b) => new Date(a.savedAt) - new Date(b.savedAt)); // Lama ke Baru

        return history.map(a => ({
            name: a.name, 
            score: parseFloat(a.data.topRanking[0].v.toFixed(4)), 
            winner: a.data.topRanking[0].name
        }));
    }, [archives]);

    // E. Master Data Chart
    const criteriaChartData = useMemo(() => {
        const benefitCount = criteria.filter(c => c.attribute === 'BENEFIT').length;
        const costCount = criteria.filter(c => c.attribute === 'COST').length;
        return [
            { name: 'Benefit', value: benefitCount },
            { name: 'Cost', value: costCount }
        ];
    }, [criteria]);

    const ahpChartData = [
        { name: 'C2 (Konten)', value: 25.5 },
        { name: 'C3 (Listening)', value: 49.5 },
        { name: 'C4 (Analitik)', value: 18.7 },
        { name: 'C7 (Integrasi)', value: 6.3 }
    ];

    // --- RENDER HELPERS ---
    const renderRankChart = () => {
        if(rankingChartData.length === 0) return <div className="h-full flex items-center justify-center text-slate-400 text-sm">Data Kosong</div>;
        
        const CommonAxis = <XAxis dataKey="name" tick={{fontSize: 10, fill:'#64748b'}} interval={0} />;
        const CommonTooltip = <RechartsTooltip cursor={{fill:'transparent'}} contentStyle={{borderRadius:'8px', border:'none', backgroundColor:'#1e293b', color:'#fff'}} />;

        if (rankChartType === 'bar') {
            return (
                <BarChart data={rankingChartData} margin={{top:10, bottom:0}}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/>
                    {CommonAxis} <YAxis /> {CommonTooltip}
                    <Bar dataKey="score" fill="#6366f1" radius={[4,4,0,0]} barSize={40}>
                        {rankingChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Bar>
                </BarChart>
            );
        }
        if (rankChartType === 'line') {
            return (
                <LineChart data={rankingChartData} margin={{top:10, bottom:0}}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/>
                    {CommonAxis} <YAxis domain={[0,1]} /> {CommonTooltip}
                    <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} dot={{r:6}} />
                </LineChart>
            );
        }
        if (rankChartType === 'pie') {
            return (
                <PieChart>
                    <Pie data={rankingChartData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="score">
                        {rankingChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    {CommonTooltip} <Legend />
                </PieChart>
            );
        }
    };

    if (loading) return <div className="p-10 text-center text-slate-400 animate-pulse flex flex-col items-center gap-2"><div className="w-8 h-8 border-4 border-indigo-500 rounded-full animate-spin border-t-transparent"></div>Memuat Dashboard...</div>;

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            <style>{cssStyles}</style>
            
            {/* HEADER & FILTER */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <LayoutDashboard className="text-indigo-600" /> {t('dash_title')}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('dash_subtitle')}</p>
                </div>
                
                <div className="flex items-center gap-2 bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                    <span className="text-xs font-bold text-slate-500 px-2">{t('lbl_select_period')}</span>
                    <select 
                        value={selectedPeriodId}
                        onChange={(e) => setSelectedPeriodId(e.target.value)}
                        className="bg-slate-50 dark:bg-slate-700 border-none rounded text-sm font-medium focus:ring-2 focus:ring-indigo-500 text-slate-700 dark:text-white outline-none py-1 pl-2 pr-8"
                    >
                        <option value="latest">Terbaru (Latest Result)</option>
                        {periods.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* 1. SMART CARDS SECTION */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard 
                    icon={Database} 
                    title={t('card_total_saas')} 
                    value={stats.totalSaas} 
                    colorClass="from-blue-400 via-indigo-500 to-cyan-400"
                />
                <StatCard 
                    icon={Calendar} 
                    title={t('card_active_period')} 
                    value={stats.activePeriodName} 
                    colorClass="from-emerald-400 via-green-500 to-teal-400"
                />
                <ChampionCard 
                    winner={stats.winnerName} 
                    score={stats.winnerScore} 
                    scenario={stats.lastScenario}
                />
            </div>

            {/* 2. GOLD ARCHIVES SECTION (BARU) */}
            {goldArchives.length > 0 && (
                <div className="space-y-4">
                    <h3 className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2 text-sm uppercase tracking-wider">
                        <Award size={18} className="text-amber-500"/> Gold Record Terkini
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {goldArchives.map((gold, idx) => (
                            <div key={idx} className="bg-white dark:bg-slate-800 p-4 rounded-xl border-l-4 border-amber-400 shadow-sm flex justify-between items-center hover:shadow-md transition">
                                <div>
                                    <div className="text-xs font-bold text-amber-600 mb-1">{gold.name}</div>
                                    <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                        {gold.summaryData.length} Skenario Dibandingkan
                                    </div>
                                    <div className="text-[10px] text-slate-400 mt-1">
                                        {new Date(gold.savedAt).toLocaleDateString()}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs text-slate-400">Top Winner</div>
                                    <div className="font-bold text-indigo-600">{gold.summaryData.reduce((prev, curr) => prev.winnerScore > curr.winnerScore ? prev : curr).winnerName}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* 3. MAIN INTERACTIVE CHARTS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* CHART 1: RANKING */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 transition-all duration-500">
                    <div className="flex justify-between items-start mb-6">
                        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <BarChart3 size={20} className="text-indigo-500"/> {t('chart_ranking_title')}
                        </h3>
                        <ChartSwitcher 
                            active={rankChartType} 
                            onChange={setRankChartType}
                            options={[
                                { key: 'bar', icon: <BarChart3 size={16}/>, label: 'Bar Chart' },
                                { key: 'line', icon: <Activity size={16}/>, label: 'Line Chart' },
                                { key: 'pie', icon: <PieIcon size={16}/>, label: 'Pie Chart' },
                            ]} 
                        />
                    </div>
                    <div className="h-72 transition-all duration-500">
                        <ResponsiveContainer width="100%" height="100%">
                            {renderRankChart()}
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* CHART 2: TREND */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-start mb-6">
                        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <TrendingUp size={20} className="text-green-500"/> {t('chart_trend_title')}
                        </h3>
                        <ChartSwitcher 
                            active={trendChartType} 
                            onChange={setTrendChartType}
                            options={[
                                { key: 'area', icon: <Activity size={16}/>, label: 'Area Chart' },
                                { key: 'bar', icon: <BarChart3 size={16}/>, label: 'Bar Chart' },
                            ]} 
                        />
                    </div>
                    <div className="h-72">
                        {trendChartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                {trendChartType === 'area' ? (
                                    <AreaChart data={trendChartData}>
                                        <defs>
                                            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="name" tick={{fontSize: 10, fill: '#64748b'}} />
                                        <YAxis domain={[0, 1]} tick={{fontSize: 10, fill: '#64748b'}} />
                                        <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                                        <Area type="monotone" dataKey="score" stroke="#10b981" fillOpacity={1} fill="url(#colorScore)" animationDuration={1500}/>
                                    </AreaChart>
                                ) : (
                                    <BarChart data={trendChartData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="name" tick={{fontSize: 10, fill: '#64748b'}} />
                                        <YAxis domain={[0, 1]} tick={{fontSize: 10, fill: '#64748b'}} />
                                        <RechartsTooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }} />
                                        <Bar dataKey="score" fill="#10b981" radius={[4,4,0,0]} animationDuration={1500}/>
                                    </BarChart>
                                )}
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                                Belum ada history trend.
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* 4. MASTER DATA CHARTS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <PieIcon size={20} className="text-orange-500"/> {t('chart_criteria_dist')}
                    </h3>
                    <div className="h-64 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={criteriaChartData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" animationDuration={1500}>
                                    {criteriaChartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                </Pie>
                                <RechartsTooltip contentStyle={{ borderRadius: '8px' }} />
                                <Legend verticalAlign="bottom" height={36}/>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <Database size={20} className="text-purple-500"/> {t('chart_weight_dist')}
                    </h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={ahpChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" tick={{fontSize: 10, fill: '#64748b'}} />
                                <YAxis tick={{fontSize: 10, fill: '#64748b'}} unit="%" />
                                <RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px' }} />
                                <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={40} label={{ position: 'top', fill: '#64748b', fontSize: 10, formatter: (v) => `${v}%` }} animationDuration={1500}/>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}