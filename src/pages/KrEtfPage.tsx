import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchAllEtfs } from '../services/api/krStock';
import type { EtfInfo } from '../data/etfDatabase';
import TradingViewInlineChart from '../components/charts/TradingViewInlineChart';
import EtfTable from '../components/EtfTable';
import AdBanner from '../components/ads/AdBanner';
import EtfChartModal from '../components/EtfChartModal';

interface KrEtfPageProps {
    initialTicker?: string | null;
}

export default function KrEtfPage({ initialTicker }: KrEtfPageProps) {
    const { t, i18n } = useTranslation();
    const [allEtfs, setAllEtfs] = useState<EtfInfo[]>([]);
    const [selectedEtf, setSelectedEtf] = useState<EtfInfo | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isChartModalOpen, setIsChartModalOpen] = useState(false);

    useEffect(() => {
        let isMounted = true;
        const loadData = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await fetchAllEtfs();
                if (isMounted) {
                    setAllEtfs(data as EtfInfo[]);
                    if (data && (data as EtfInfo[]).length > 0) {
                        if (initialTicker) {
                            const target = (data as EtfInfo[]).find(e => e.symbol === initialTicker);
                            setSelectedEtf(target || (data as EtfInfo[])[0]);
                        } else {
                            setSelectedEtf((data as EtfInfo[])[0]);
                        }
                    }
                }
            } catch (err: any) {
                if (isMounted) setError(err.message || t('etf_page.error'));
            } finally {
                if (isMounted) setLoading(false);
            }
        };
        loadData();
        return () => { isMounted = false; };
    }, [initialTicker, t]);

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
        if (etf.theme === '한국 전체 시장' || etf.theme === '코스피 200' || etf.theme === '200') return '#10B981';
        return '#3B82F6';
    };

    if (loading) {
        return (
            <div className="h-[400px] flex flex-col items-center justify-center bg-white dark:bg-finance-surface rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-finance-primary dark:border-finance-secondary"></div>
                <p className="mt-4 text-sm text-finance-muted font-medium tracking-widest uppercase">{t('etf_page.loading')} KR...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-xl text-center">
                <p className="text-red-600 dark:text-red-400 font-bold">{error}</p>
            </div>
        );
    }

    if (!allEtfs.length || !selectedEtf) return null;

    const isKo = i18n.language === 'ko';
    
    return (
        <div className="relative">
            <EtfChartModal 
                isOpen={isChartModalOpen} 
                onClose={() => setIsChartModalOpen(false)} 
                etf={selectedEtf} 
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
                <div className="lg:col-span-5 xl:col-span-4 h-full flex flex-col sticky top-6">
                    <EtfTable etfs={allEtfs} onSelectEtf={handleSelectEtf} onOpenChart={handleOpenChartModal} />
                </div>

                <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6 w-full">
                    <div className="bg-white dark:bg-finance-surface p-6 sm:p-8 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-lg relative overflow-hidden">
                        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 blur-3xl rounded-full opacity-10 pointer-events-none transition-colors duration-500" style={{ backgroundColor: getThemeColor(selectedEtf) }}></div>
                        
                        <div className="relative z-10 flex flex-col xl:flex-row justify-between gap-8">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-4 border-b border-gray-100 dark:border-gray-800 pb-4">
                                    <span className="text-4xl shadow-sm">🇰🇷</span>
                                    <div>
                                        <h2 
                                            onClick={() => setIsChartModalOpen(true)}
                                            className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight cursor-pointer hover:text-finance-primary transition-colors underline decoration-dotted decoration-2 underline-offset-4"
                                        >
                                            {selectedEtf.name}
                                        </h2>
                                        <div className="flex items-center gap-2 mt-1.5">
                                            <span className="px-2.5 py-0.5 text-white text-xs font-black rounded tracking-widest transition-colors duration-500 shadow-sm" style={{ backgroundColor: getThemeColor(selectedEtf) }}>
                                                {selectedEtf.symbol}
                                            </span>
                                            <span className="text-xs font-medium text-gray-500 dark:text-finance-muted px-2 py-0.5 bg-gray-100 dark:bg-slate-800 rounded">{selectedEtf.theme}</span>
                                            {selectedEtf.direction === 'Inverse' && <span className="text-[10px] font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded">INVERSE {t('etf_page.inverse')}</span>}
                                            {selectedEtf.leverage > 1 && <span className="text-[10px] font-bold text-purple-600 bg-purple-100 px-2 py-0.5 rounded">{selectedEtf.leverage}X {t('etf_page.leverage')}</span>}
                                        </div>
                                    </div>
                                </div>
                                
                                <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm sm:text-base font-medium text-left break-keep">
                                    {selectedEtf.description}
                                </p>
                            </div>

                            <div className="flex flex-row xl:flex-col gap-4 shrink-0 min-w-[200px]">
                                <div className="flex-1 bg-gray-50 dark:bg-slate-800/80 p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-center transition-all hover:bg-gray-100 dark:hover:bg-slate-700/50">
                                    <p className="text-[11px] font-bold text-gray-400 dark:text-finance-muted uppercase tracking-widest">{t('etf_page.current_price')}</p>
                                    <h3 className="text-2xl font-black mt-2 text-gray-900 dark:text-white tracking-tighter">
                                        {selectedEtf.currentPrice.toLocaleString()} {isKo ? '원' : 'KRW'}
                                    </h3>
                                </div>
                                <div className="flex-1 bg-gray-50 dark:bg-slate-800/80 p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-center transition-all hover:bg-gray-100 dark:hover:bg-slate-700/50">
                                    <p className="text-[11px] font-bold text-gray-400 dark:text-finance-muted uppercase tracking-widest">{t('etf_page.ytd_return')}</p>
                                    <h3 className={`text-3xl font-black mt-2 tracking-tighter ${selectedEtf.ytdReturn >= 0 ? 'text-finance-success' : 'text-finance-danger'}`}>
                                        {selectedEtf.ytdReturn > 0 ? '+' : ''}{selectedEtf.ytdReturn.toFixed(2)}%
                                    </h3>
                                </div>
                            </div>
                        </div>
                    </div>

                    <AdBanner type="horizontal" />

                    <div className={`grid grid-cols-1 ${selectedEtf.topHoldings ? '2xl:grid-cols-3' : ''} gap-6`}>
                        <div className={`bg-white dark:bg-finance-surface p-6 sm:p-7 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col ${selectedEtf.topHoldings ? '2xl:col-span-2' : ''}`}>
                            <div className="mb-4">
                                <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">{t('etf_page.price_trend')}</h2>
                            </div>
                            <div className="relative w-full flex-1 min-h-[400px]">
                                <TradingViewInlineChart 
                                    key={selectedEtf.symbol}
                                    symbol={selectedEtf.symbol} 
                                    market={selectedEtf.market}
                                    data={selectedEtf.historicalData}
                                />
                            </div>
                        </div>

                        {selectedEtf.topHoldings && (
                            <div className="bg-white dark:bg-finance-surface p-6 sm:p-7 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col h-[450px]">
                                <h2 className="text-lg font-extrabold text-gray-900 dark:text-white mb-1">
                                    {t('etf_page.holdings')}
                                    {selectedEtf.totalHoldingsCount && (
                                        <span className="ml-2 text-sm font-medium text-gray-500 dark:text-finance-muted">
                                            ({t('common.total')} {selectedEtf.totalHoldingsCount}{t('common.unit_ea')})
                                        </span>
                                    )}
                                </h2>
                                <p className="text-xs text-gray-500 dark:text-finance-muted mb-4 font-medium">{t('etf_page.weight_desc')}</p>
                                
                                <div className="flex-1 flex flex-col gap-2 overflow-y-auto pr-2 smooth-scroll">
                                    {selectedEtf.topHoldings.map((holding, idx) => (
                                        <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-gray-50 dark:bg-slate-800/40 border border-transparent hover:border-gray-200 dark:hover:bg-slate-800 dark:hover:border-gray-700 transition-colors">
                                            <div className="flex items-center gap-3 w-[60%]">
                                                <span className="w-5 text-center text-xs font-black text-gray-400 dark:text-gray-500 shrink-0">{idx + 1}</span>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{holding.symbol}</p>
                                                    <p className="text-[10px] text-gray-500 dark:text-finance-muted truncate">{holding.name}</p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end w-[35%]">
                                                <span className="text-sm font-black text-finance-primary dark:text-finance-secondary">{holding.weight.toFixed(2)}%</span>
                                                <div className="w-full max-w-[80px] h-1.5 mt-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden shrink-0">
                                                    <div className="h-full bg-finance-primary dark:bg-finance-secondary rounded-full" style={{ width: `${holding.weight * 2.5}%` }}></div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
