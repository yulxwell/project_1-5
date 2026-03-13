import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import MarketChart from '../components/charts/AdvancedTradingViewChart';

interface IndexItem {
    id: string;
    symbol: string;
    name: string;
    nameEn: string;
    icon: string;
    category: 'KR' | 'US' | 'GLOBAL' | 'OTHER';
    price: string;
    change: string;
    changePercent: string;
    isUp: boolean;
}

const INDICES: IndexItem[] = [
    { id: 'KOSPI', symbol: 'KRX:KOSPI', name: '코스피', nameEn: 'KOSPI', icon: '🇰🇷', category: 'KR', price: '2,583.27', change: '+15.42', changePercent: '+0.60%', isUp: true },
    { id: 'KOSDAQ', symbol: 'KRX:KOSDAQ', name: '코스닥', nameEn: 'KOSDAQ', icon: '📈', category: 'KR', price: '845.21', change: '-2.15', changePercent: '-0.25%', isUp: false },
    { id: 'KOSPI_FUT', symbol: 'KRX:101V06', name: '코스피 선물', nameEn: 'KOSPI Futures', icon: '⚡', category: 'KR', price: '342.15', change: '+0.45', changePercent: '+0.13%', isUp: true },
    { id: 'NASDAQ', symbol: 'NASDAQ:IXIC', name: '나스닥', nameEn: 'NASDAQ', icon: '🇺🇸', category: 'US', price: '16,234.50', change: '+125.30', changePercent: '+0.78%', isUp: true },
    { id: 'SP500', symbol: 'SP:SPX', name: 'S&P 500', nameEn: 'S&P 500', icon: '🔬', category: 'US', price: '5,123.69', change: '+20.14', changePercent: '+0.39%', isUp: true },
    { id: 'NIKKEI', symbol: 'INDEX:NKY', name: '니케이 225', nameEn: 'Nikkei 225', icon: '🇯🇵', category: 'GLOBAL', price: '38,562.10', change: '-120.40', changePercent: '-0.31%', isUp: false },
    { id: 'WTI', symbol: 'CL1!', name: '원유선물', nameEn: 'WTI Crude Oil', icon: '🛢️', category: 'OTHER', price: '78.45', change: '+1.20', changePercent: '+1.55%', isUp: true },
    { id: 'USDKRW', symbol: 'FX_IDC:USDKRW', name: '원/달러 환율', nameEn: 'USD/KRW', icon: '💵', category: 'OTHER', price: '1,332.50', change: '-4.20', changePercent: '-0.31%', isUp: false },
    { id: 'BTC', symbol: 'BINANCE:BTCUSDT', name: '비트코인', nameEn: 'Bitcoin', icon: '₿', category: 'OTHER', price: '64,250.00', change: '+2,150.00', changePercent: '+3.46%', isUp: true },
];


export default function OverviewPage() {
    const { t, i18n } = useTranslation();
    const [selectedId, setSelectedId] = useState<string>('KOSPI');
    
    useEffect(() => {
        // 서울 시간 기준으로 기본 지수 결정
        const seoulDate = new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul' });
        const date = new Date(seoulDate);
        const hour = date.getHours();
        const minute = date.getMinutes();
        const currentTime = hour * 100 + minute;

        // 정규장 시간: 09:00 - 15:30 (월~금 고려는 생략 또는 추가)
        const isMarketOpen = currentTime >= 900 && currentTime < 1530;

        if (!isMarketOpen) {
            setSelectedId('KOSPI_FUT');
        } else {
            setSelectedId('KOSPI');
        }
    }, []);

    const selectedIndex = INDICES.find(idx => idx.id === selectedId) || INDICES[0];
    const isEn = i18n.language === 'en';

    return (
        <div className="animate-fade-in space-y-6">
            <Helmet>
                <title>{isEn ? "Market Overview - ETF Dash" : "시장 개요 - ETF Dash"}</title>
            </Helmet>

            <div className="flex flex-col gap-6">
                <div className="text-left">
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-finance-text tracking-tight uppercase">
                        {t('sidebar.overview', '시장 개요')}
                    </h1>
                    <p className="mt-2 text-base text-gray-500 dark:text-finance-muted font-medium">
                        {isEn ? "Real-time global market indices and trends" : "전 세계 주요 시장 지수 및 트렌드를 한눈에 확인하세요."}
                    </p>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                    {/* Index List - Left */}
                    <div className="xl:col-span-3 flex flex-col gap-3">
                        <div className="bg-white dark:bg-finance-surface rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-xl p-4 overflow-hidden h-full flex flex-col">
                            <h3 className="px-4 py-3 text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest mb-2 border-b border-gray-100 dark:border-gray-800">
                                {isEn ? "World Indices" : "글로벌 주요 지수"}
                            </h3>
                            <div className="flex flex-col gap-1 overflow-y-auto smooth-scroll pr-1 flex-1">
                                {INDICES.map((idx) => (
                                    <button
                                        key={idx.id}
                                        onClick={() => setSelectedId(idx.id)}
                                        className={`flex items-center justify-between px-5 py-4 rounded-xl transition-all duration-300 group border ${
                                            selectedId === idx.id
                                                ? 'bg-gradient-to-r from-finance-primary/10 to-transparent border-finance-primary/30 dark:border-finance-primary/40'
                                                : 'border-transparent hover:bg-gray-50 dark:hover:bg-slate-800/40'
                                        }`}
                                    >
                                        <div className="flex flex-col text-left">
                                            <span className={`text-sm font-extrabold tracking-tight truncate transition-colors ${
                                                selectedId === idx.id 
                                                    ? 'text-finance-primary dark:text-finance-secondary' 
                                                    : 'text-slate-800 dark:text-slate-200 group-hover:text-finance-primary dark:group-hover:text-finance-secondary'
                                            }`}>
                                                {isEn ? idx.nameEn : idx.name}
                                            </span>
                                            <span className={`text-[10px] font-bold uppercase transition-colors mt-0.5 ${
                                                selectedId === idx.id
                                                    ? 'text-finance-primary/70 dark:text-finance-secondary/70'
                                                    : 'text-slate-400 dark:text-slate-500'
                                            }`}>
                                                {idx.symbol.split(':')[1] || idx.symbol}
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-end flex-grow ml-2">
                                            <span className={`text-sm font-black tracking-tight truncate transition-colors ${selectedId === idx.id ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-200'}`}>
                                                {idx.price}
                                            </span>
                                            <div className={`flex items-center gap-1 text-[10px] font-bold mt-0.5 ${idx.isUp ? 'text-rose-500' : 'text-blue-500'}`}>
                                                <span>{idx.isUp ? '▲' : '▼'}</span>
                                                <span>{idx.changePercent}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-center w-3 h-3 ml-2 shrink-0">
                                            {selectedId === idx.id && (
                                                <div className="w-1.5 h-1.5 rounded-full bg-finance-primary dark:bg-finance-secondary shadow-[0_0_8px_rgba(59,130,246,0.6)] animate-pulse" />
                                            )}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Chart Area - Right */}
                    <div className="xl:col-span-9">
                        <div className="bg-white dark:bg-finance-surface rounded-[2rem] border border-gray-100 dark:border-gray-800 shadow-2xl p-6 md:p-8 h-full min-h-[600px] flex flex-col">
                            <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-100 dark:border-gray-800">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tighter leading-none">
                                            {isEn ? selectedIndex.nameEn : selectedIndex.name}
                                        </h2>
                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                                            {selectedIndex.symbol}
                                        </span>
                                    </div>
                                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 pl-1">
                                        {isEn ? 'Real-time interactive chart' : '실시간 인터랙티브 차트'}
                                    </p>
                                </div>
                                <div className="flex bg-slate-50 dark:bg-slate-800/40 px-5 py-3 rounded-2xl border border-gray-100 dark:border-gray-700/50 hidden md:flex items-center gap-4">
                                    <div className="relative flex h-3 w-3">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">{isEn ? 'Market Status' : '시장 상태'}</p>
                                        <h3 className="text-xs font-black mt-1 text-slate-900 dark:text-white leading-none tracking-wider">ONGOING</h3>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 rounded-[1.5rem] overflow-hidden border border-gray-100 dark:border-gray-800">
                                <MarketChart 
                                    key={selectedIndex.id}
                                    symbol={selectedIndex.symbol} 
                                    indexName={isEn ? selectedIndex.nameEn : selectedIndex.name} 
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
