import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { EtfInfo } from '../data/etfDatabase';
import { ETF_DATABASE } from '../data/etfDatabase';
import TradingViewInlineChart from '../components/charts/TradingViewInlineChart';
import EtfTable from '../components/EtfTable';
import AdBanner from '../components/ads/AdBanner';
import EtfChartModal from '../components/EtfChartModal';

interface UsEtfPageProps {
    initialTicker?: string | null;
}

export default function UsEtfPage({ initialTicker }: UsEtfPageProps) {
    const { t, i18n } = useTranslation();
    const [marketFilter] = useState<'US' | 'KR'>('US');
    const [selectedEtf, setSelectedEtf] = useState<EtfInfo | null>(null);
    const [isChartModalOpen, setIsChartModalOpen] = useState(false);

    // Filter ETFs by market
    const filteredByMarket = useMemo(() => {
        return ETF_DATABASE.filter(etf => etf.market === marketFilter);
    }, [marketFilter]);

    useEffect(() => {
        if (filteredByMarket.length > 0) {
            if (initialTicker) {
                const target = filteredByMarket.find(e => e.symbol === initialTicker);
                setSelectedEtf(target || filteredByMarket[0]);
            } else {
                setSelectedEtf(filteredByMarket[0]);
            }
        }
    }, [initialTicker, filteredByMarket]);

    const handleSelectEtf = (etf: EtfInfo) => {
        setSelectedEtf(etf);
    };

    const handleOpenChartModal = (etf: EtfInfo) => {
        setSelectedEtf(etf);
        setIsChartModalOpen(true);
    };

    const getThemeColor = (etf: EtfInfo) => {
        if (etf.direction === 'Inverse') return '#EF4444';
        if (etf.leverage >= 3) return '#8B5CF6';
        if (etf.leverage === 2) return '#F59E0B';
        return '#3B82F6';
    };

    if (!selectedEtf) return null;

    const isEn = i18n.language === 'en';
    const displayName = isEn ? selectedEtf.nameEn : selectedEtf.name;
    const displayDesc = isEn ? (selectedEtf.descriptionEn || selectedEtf.description) : selectedEtf.description;

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <EtfChartModal 
                isOpen={isChartModalOpen} 
                onClose={() => setIsChartModalOpen(false)} 
                etf={selectedEtf} 
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 xl:col-span-4 h-full flex flex-col lg:sticky lg:top-24">
                    <EtfTable etfs={filteredByMarket} onSelectEtf={handleSelectEtf} onOpenChart={handleOpenChartModal} />
                </div>

                <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6 w-full">
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 blur-3xl rounded-full opacity-10 pointer-events-none transition-colors duration-500" style={{ backgroundColor: getThemeColor(selectedEtf) }}></div>
                        
                        <div className="relative z-10">
                            <div className="flex items-center gap-4 mb-6">
                                <span className="text-4xl filter drop-shadow-md">{selectedEtf.market === 'US' ? '🇺🇸' : '🇰🇷'}</span>
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <h2 
                                            onClick={() => setIsChartModalOpen(true)}
                                            className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tighter leading-none cursor-pointer hover:text-finance-primary transition-colors underline decoration-dotted decoration-2 underline-offset-8"
                                        >
                                            {displayName}
                                        </h2>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <span className="px-2 py-0.5 text-white text-[10px] font-black rounded uppercase tracking-widest shadow-lg" style={{ backgroundColor: getThemeColor(selectedEtf) }}>
                                                {selectedEtf.symbol}
                                            </span>
                                            <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded uppercase">{selectedEtf.theme}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm sm:text-lg font-medium text-left break-keep opacity-90 max-w-3xl">
                                {displayDesc}
                            </p>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-10">
                                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-3xl border border-gray-50 dark:border-gray-700/50">
                                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('etf_page.current_price')}</p>
                                    <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white tracking-tighter">
                                        {selectedEtf.market === 'US' ? `$${selectedEtf.currentPrice.toLocaleString()}` : 
                                         (i18n.language === 'en' ? `${selectedEtf.currentPrice.toLocaleString()} KRW` : `${selectedEtf.currentPrice.toLocaleString()}원`)}
                                    </h3>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-3xl border border-gray-100 dark:border-gray-700/50">
                                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('etf_page.ytd_return')}</p>
                                    <h3 className={`text-2xl font-black mt-1 tracking-tighter ${selectedEtf.ytdReturn >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                        {selectedEtf.ytdReturn > 0 ? '+' : ''}{selectedEtf.ytdReturn}%
                                    </h3>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-3xl border border-gray-50 dark:border-gray-700/50 hidden sm:block">
                                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('etfTable.columns.yield')}</p>
                                    <h3 className="text-2xl font-black mt-1 text-slate-900 dark:text-white tracking-tighter">{selectedEtf.dividendYield}%</h3>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                        <div className="xl:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-xl min-h-[450px]">
                            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                                <svg className="w-5 h-5 text-finance-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                                {t('etfTable.trend')}
                            </h2>
                            <div className="relative w-full h-[350px]">
                                <TradingViewInlineChart 
                                    market={selectedEtf.market}
                                    data={selectedEtf.historicalData} 
                                    height={350}
                                />
                            </div>
                        </div>

                        {selectedEtf.topHoldings && (
                            <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-xl h-[450px] flex flex-col">
                                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6 uppercase tracking-tight">
                                    {t('etf_page.top_holdings')}
                                    {selectedEtf.totalHoldingsCount && (
                                        <span className="ml-2 text-sm font-bold text-slate-400 dark:text-slate-500 normal-case">
                                            ({t('common.total')} {selectedEtf.totalHoldingsCount}{t('common.unit_ea')})
                                        </span>
                                    )}
                                </h2>
                                <div className="space-y-4 overflow-y-auto pr-2 smooth-scroll flex-1">
                                    {selectedEtf.topHoldings.map((holding, idx) => (
                                        <div key={idx} className="flex justify-between items-center group">
                                            <div className="flex items-center gap-3">
                                                <span className="w-5 text-[10px] font-black text-slate-300 dark:text-slate-600 group-hover:text-finance-primary transition-colors">{idx + 1}</span>
                                                <div>
                                                    <p className="text-sm font-black text-slate-800 dark:text-slate-200 tracking-tight">{holding.symbol}</p>
                                                    <p className="text-[10px] font-bold text-slate-400 truncate w-32">{holding.name}</p>
                                                </div>
                                            </div>
                                            <span className="text-sm font-black text-slate-900 dark:text-white">{holding.weight}%</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    
                    <AdBanner type="horizontal" />
                </div>
            </div>
        </div>
    );
}
