import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { ETF_DATABASE } from '../data/etfDatabase';

interface EtfMapPageProps {
    onSelectEtf?: (market: 'US' | 'KR', symbol: string) => void;
}

export default function EtfMapPage({ onSelectEtf }: EtfMapPageProps) {
    const { t } = useTranslation();
    const [market, setMarket] = useState<'US' | 'KR'>('US');

    const filteredEtfs = ETF_DATABASE.filter(e => e.market === market);
    const themes = Array.from(new Set(filteredEtfs.map(e => e.theme)));

    // Define standard leverage columns
    const inverseLeverages = [-3, -2, -1.5, -1];
    const longLeverages = [1, 1.5, 2, 3];

    return (
        <div className="animate-fade-in pb-20">
            <Helmet>
                <title>ETF Map - {market} Market</title>
            </Helmet>

            <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
                        <div className="w-2 h-8 bg-finance-primary rounded-full"></div>
                        ETF Map Matrix
                    </h1>
                    <p className="mt-2 text-gray-500 dark:text-finance-muted font-medium">스크롤을 통해 투자대상의 레버리지를 확인해보아요.</p>
                </div>

                <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
                    <button
                        onClick={() => setMarket('US')}
                        className={`px-6 py-2 rounded-lg font-bold transition-all text-sm ${
                            market === 'US'
                                ? 'bg-white dark:bg-finance-surface text-finance-primary shadow-sm border border-gray-200 dark:border-gray-700'
                                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                        }`}
                    >
                        US Market
                    </button>
                    <button
                        onClick={() => setMarket('KR')}
                        className={`px-6 py-2 rounded-lg font-bold transition-all text-sm ${
                            market === 'KR'
                                ? 'bg-white dark:bg-finance-surface text-finance-primary shadow-sm border border-gray-200 dark:border-gray-700'
                                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                        }`}
                    >
                        KR Market
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-gray-200 dark:border-gray-800 shadow-2xl bg-white dark:bg-finance-surface">
                <div className="min-w-[1450px]">
                    {/* Header */}
                    <div className="grid grid-cols-[repeat(4,1fr)_200px_repeat(4,1fr)] sticky top-0 z-20 shadow-sm">
                        {/* Inverse Header */}
                        <div className="col-span-4 grid grid-cols-4 bg-[#EBF5FF] dark:bg-blue-950/40">
                            <div className="col-span-4 py-4 text-center text-xs font-black text-[#1E40AF] dark:text-blue-400 uppercase tracking-[0.2em] border-b border-blue-200/50 dark:border-blue-900/30">
                                {t('etfTable.filters.inverse')} (INVERSE)
                            </div>
                            {inverseLeverages.map(lev => (
                                <div key={lev} className="py-4 text-center text-sm font-black text-blue-600 dark:text-blue-500">{lev}x</div>
                            ))}
                        </div>
                        
                        {/* Target Header */}
                        <div className="py-2 flex items-center justify-center text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest border-x border-gray-200 dark:border-gray-800 bg-white dark:bg-finance-surface px-6">
                            투자대상
                        </div>
                        
                        {/* Leverage Header */}
                        <div className="col-span-4 grid grid-cols-4 bg-[#FFF1F2] dark:bg-rose-950/40">
                            <div className="col-span-4 py-4 text-center text-xs font-black text-[#9F1239] dark:text-rose-400 uppercase tracking-[0.2em] border-b border-rose-200/50 dark:border-rose-900/30">
                                {t('etfTable.filters.leverage')} (LEVERAGE)
                            </div>
                            {longLeverages.map(lev => (
                                <div key={lev} className="py-4 text-center text-sm font-black text-rose-600 dark:text-rose-500">{lev}x</div>
                            ))}
                        </div>
                    </div>

                    {/* Rows */}
                    <div className="divide-y divide-gray-100 dark:divide-gray-800/80">
                        {themes.map(theme => (
                            <div key={theme} className="grid grid-cols-[repeat(4,1fr)_200px_repeat(4,1fr)] items-stretch hover:bg-gray-50/30 dark:hover:bg-slate-900/10 transition-colors">
                                {/* Inverse Section */}
                                <div className="col-span-4 grid grid-cols-4 bg-blue-50/10 dark:bg-blue-900/5">
                                    {inverseLeverages.map(lev => (
                                        <div key={lev} className="p-4 border-r border-blue-100/30 dark:border-blue-800/20 min-h-[140px] flex flex-col gap-2.5">
                                            {filteredEtfs
                                                .filter(e => e.theme === theme && e.direction === 'Inverse' && (e.leverage === Math.abs(lev) || (lev === -1 && e.leverage === 1)))
                                                .map(etf => (
                                                    <div 
                                                        key={etf.symbol}
                                                        onClick={() => onSelectEtf?.(market, etf.symbol)}
                                                        className="px-3 py-2.5 bg-white dark:bg-slate-800 rounded-xl shadow-[0_4px_12px_-4px_rgba(59,130,246,0.25)] border border-blue-200 dark:border-blue-900/50 cursor-pointer hover:ring-2 hover:ring-blue-400 transition-all active:scale-95 group"
                                                    >
                                                        <p className="text-[11px] font-black text-blue-600 dark:text-blue-400 leading-tight mb-1 tracking-tighter">{etf.symbol}</p>
                                                        <p className="text-[11px] font-bold text-gray-600 dark:text-gray-300 truncate leading-tight">{etf.name}</p>
                                                    </div>
                                                ))}
                                        </div>
                                    ))}
                                </div>

                                {/* Target Column (Sticky-like via Grid) */}
                                <div className="px-6 py-10 text-center bg-white dark:bg-finance-surface border-x border-gray-200 dark:border-gray-800 flex flex-col items-center justify-center gap-2 shadow-[inset_0_0_20px_rgba(0,0,0,0.02)]">
                                    <span className="text-base font-black text-gray-900 dark:text-white leading-tight">{theme}</span>
                                    <span className="text-[10px] font-bold text-gray-400 dark:text-finance-muted uppercase tracking-tighter">Underlying Asset</span>
                                </div>

                                {/* Leverage Section */}
                                <div className="col-span-4 grid grid-cols-4 bg-rose-50/10 dark:bg-rose-900/5">
                                    {longLeverages.map(lev => (
                                        <div key={lev} className="p-4 border-l border-rose-100/30 dark:border-rose-800/20 min-h-[140px] flex flex-col gap-2.5">
                                            {filteredEtfs
                                                .filter(e => e.theme === theme && e.direction === 'Long' && (e.leverage === lev || (lev === 1 && e.leverage === 1)))
                                                .map(etf => (
                                                    <div 
                                                        key={etf.symbol}
                                                        onClick={() => onSelectEtf?.(market, etf.symbol)}
                                                        className="px-3 py-2.5 bg-white dark:bg-slate-800 rounded-xl shadow-[0_4px_12px_-4px_rgba(244,63,94,0.25)] border border-rose-200 dark:border-rose-900/50 cursor-pointer hover:ring-2 hover:ring-rose-400 transition-all active:scale-95 group"
                                                    >
                                                        <p className="text-[11px] font-black text-rose-600 dark:text-rose-400 leading-tight mb-1 tracking-tighter">{etf.symbol}</p>
                                                        <p className="text-[11px] font-bold text-gray-600 dark:text-gray-300 truncate leading-tight">{etf.name}</p>
                                                    </div>
                                                ))}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            
            <div className="mt-10 flex items-center justify-center gap-8 text-gray-400 dark:text-finance-muted text-xs font-bold uppercase tracking-widest">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-sm"></div>
                    <span>{t('etfTable.filters.inverse')}</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-rose-500 rounded-sm"></div>
                    <span>{t('etfTable.filters.leverage')}</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
                    <span>{t('etfTable.filters.long')} 1x</span>
                </div>
            </div>
        </div>
    );
}
