import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { EtfInfo } from '../data/etfDatabase';
import TradingViewInlineChart from './charts/TradingViewInlineChart';

interface EtfTableProps {
    etfs: EtfInfo[];
    onSelectEtf: (etf: EtfInfo) => void;
    onOpenChart?: (etf: EtfInfo) => void;
}

export default function EtfTable({ etfs, onSelectEtf, onOpenChart }: EtfTableProps) {
    const { t, i18n } = useTranslation();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDirection, setFilterDirection] = useState<'All' | 'Long' | 'Inverse'>('All');
    const [filterLeverage, setFilterLeverage] = useState<'All' | '1x' | '2x' | '3x'>('All');

    const filteredEtfs = useMemo(() => {
        return etfs.filter(etf => {
            const matchesSearch = 
                etf.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                etf.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                etf.nameEn.toLowerCase().includes(searchTerm.toLowerCase());
            
            const matchesDirection = filterDirection === 'All' || etf.direction === filterDirection;
            
            const matchesLeverage = filterLeverage === 'All' || 
                                    (filterLeverage === '1x' && etf.leverage === 1) ||
                                    (filterLeverage === '2x' && etf.leverage === 2) ||
                                    (filterLeverage === '3x' && etf.leverage === 3);
            
            return matchesSearch && matchesDirection && matchesLeverage;
        });
    }, [etfs, searchTerm, filterDirection, filterLeverage]);

    return (
        <div className="space-y-6">
            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                <div className="relative w-full md:w-96">
                    <input 
                        type="text" 
                        placeholder={t('etfTable.search')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-gray-100 dark:border-gray-700 text-sm focus:ring-2 focus:ring-finance-primary/20 outline-none transition-all shadow-sm"
                    />
                    <svg className="absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>

                <div className="flex flex-wrap gap-2">
                    <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-xl">
                        {(['All', 'Long', 'Inverse'] as const).map(dir => (
                            <button
                                key={dir}
                                onClick={() => setFilterDirection(dir)}
                                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filterDirection === dir ? 'bg-white dark:bg-slate-700 text-finance-primary dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
                            >
                                {dir === 'Inverse' ? t('dashboard.inverse') : (dir === 'All' ? t('dashboard.direction') : dir)}
                            </button>
                        ))}
                    </div>
                    <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-xl">
                        {(['All', '1x', '2x', '3x'] as const).map(lev => (
                            <button
                                key={lev}
                                onClick={() => setFilterLeverage(lev)}
                                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filterLeverage === lev ? 'bg-white dark:bg-slate-700 text-finance-primary dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
                            >
                                {lev}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* ETF Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                        <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-gray-100 dark:border-gray-800">
                            <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">{t('etfTable.assetInfo')}</th>
                            <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">{t('etfTable.stats')}</th>
                            <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest w-48">{t('etfTable.trend')}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-gray-800/50">
                        {filteredEtfs.map((etf) => (
                            <tr 
                                key={etf.symbol} 
                                onClick={() => onSelectEtf(etf)}
                                className="group hover:bg-slate-50/80 dark:hover:bg-slate-800/30 cursor-pointer transition-all animate-in fade-in slide-in-from-bottom-2 duration-300"
                            >
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-4">
                                        <div className="flex flex-col">
                                            <span 
                                                onClick={(e) => {
                                                    if (onOpenChart) {
                                                        e.stopPropagation();
                                                        onOpenChart(etf);
                                                    }
                                                }}
                                                className="text-sm font-black text-slate-900 dark:text-white tracking-tight hover:text-finance-primary transition-colors decoration-dotted hover:underline cursor-pointer"
                                            >
                                                {i18n.language === 'en' ? etf.nameEn : etf.name}
                                            </span>
                                            <div className="flex items-center gap-2 mt-1">
                                                <code className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded uppercase">{etf.symbol}</code>
                                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${etf.direction === 'Long' ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
                                                    {etf.direction} {etf.leverage}x
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="grid grid-cols-2 gap-x-8 gap-y-1">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{t('etfTable.columns.price')}</span>
                                            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                                {etf.market === 'US' ? `$${etf.currentPrice.toLocaleString()}` : 
                                                 (i18n.language === 'en' ? `${etf.currentPrice.toLocaleString()} KRW` : `${etf.currentPrice.toLocaleString()}원`)}
                                            </span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{t('etfTable.columns.ytd')}</span>
                                            <span className={`text-sm font-bold ${etf.ytdReturn >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                                {etf.ytdReturn >= 0 ? '+' : ''}{etf.ytdReturn}%
                                            </span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{t('etfTable.columns.yield')}</span>
                                            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{etf.dividendYield}%</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-3 text-right">
                                    <div className="h-10 w-32 ml-auto opacity-70 group-hover:opacity-100 transition-opacity">
                                        <TradingViewInlineChart 
                                            market={etf.market} 
                                            data={etf.historicalData} 
                                            height={40} 
                                        />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
