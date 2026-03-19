import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import BeautifulChart from '../components/charts/BeautifulChart';
import { db } from '../../firebase';
import { collection, getDocs } from 'firebase/firestore';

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
    net_individual?: number;
    net_foreign?: number;
    net_institution?: number;
    basePrice?: string;
    ttBuyingPrice?: string;
    history?: { time: number; value: number }[];
    history_v2?: {
        '1m'?: { time: number; value: number }[];
        '1d'?: { time: number; value: number }[];
        '1mo'?: { time: number; value: number }[];
    };
}

const INDICES: IndexItem[] = [
    { id: 'KOSPI', symbol: 'TVC:KOSPI', name: '코스피', nameEn: 'KOSPI', icon: '🇰🇷', category: 'KR', price: '2,583.27', change: '+15.42', changePercent: '+0.60%', isUp: true },
    { id: 'KOSDAQ', symbol: 'TVC:KOSDAQ', name: '코스닥', nameEn: 'KOSDAQ', icon: '📈', category: 'KR', price: '845.21', change: '-2.15', changePercent: '-0.25%', isUp: false },
    { id: 'NASDAQ_FUT', symbol: 'CME_MINI:NQ1!', name: '나스닥 선물', nameEn: 'NASDAQ Futures', icon: '⚡', category: 'US', price: '18,245.25', change: '+45.50', changePercent: '+0.25%', isUp: true },
    { id: 'GOLD', symbol: 'TVC:GOLD', name: '금 선물', nameEn: 'Gold Futures', icon: '🟡', category: 'OTHER', price: '2,158.40', change: '+12.30', changePercent: '+0.57%', isUp: true },
    { id: 'SILVER', symbol: 'TVC:SILVER', name: '은 선물', nameEn: 'Silver Futures', icon: '⚪', category: 'OTHER', price: '24.85', change: '+0.15', changePercent: '+0.61%', isUp: true },
    { id: 'USDKRW', symbol: 'FX_IDC:USDKRW', name: '원/달러 환율', nameEn: 'USD/KRW', icon: '💵', category: 'OTHER', price: '1,332.50', change: '-4.20', changePercent: '-0.31%', isUp: false, basePrice: '1,330.50' },
    { id: 'NASDAQ', symbol: 'TVC:IXIC', name: '나스닥', nameEn: 'NASDAQ', icon: '🇺🇸', category: 'US', price: '16,234.50', change: '+125.30', changePercent: '+0.78%', isUp: true },
    { id: 'SP500', symbol: 'TVC:SPX', name: 'S&P 500', nameEn: 'S&P 500', icon: '🔬', category: 'US', price: '5,123.69', change: '+20.14', changePercent: '+0.39%', isUp: true },
    { id: 'NIKKEI', symbol: 'TVC:NI225', name: '니케이 225', nameEn: 'Nikkei 225', icon: '🇯🇵', category: 'GLOBAL', price: '38,562.10', change: '-120.40', changePercent: '-0.31%', isUp: false },
    { id: 'KOSPI_FUT', symbol: 'KRX:101V06', name: '코스피 선물', nameEn: 'KOSPI Futures', icon: '⚡', category: 'KR', price: '342.15', change: '+0.45', changePercent: '+0.13%', isUp: true },
    { id: 'WTI', symbol: 'TVC:USOIL', name: '원유선물', nameEn: 'WTI Crude Oil', icon: '🛢️', category: 'OTHER', price: '78.45', change: '+1.20', changePercent: '+1.55%', isUp: true },
    { id: 'BTC', symbol: 'BINANCE:BTCUSDT', name: '비트코인', nameEn: 'Bitcoin', icon: '₿', category: 'OTHER', price: '64,250.00', change: '+2,150.00', changePercent: '+3.46%', isUp: true },
];


export default function OverviewPage() {
    const { t, i18n } = useTranslation();
    
    // Step 1: 상태 관리 (State) 추가
    // 초기 기본값(Default)은 KOSDAQ 차트가 보이도록 설정
    const [selectedId, setSelectedId] = useState<string>('KOSPI');
    const [selectedInterval, setSelectedInterval] = useState<'1m' | '1d' | '1mo'>('1m');
    const [chartType, setChartType] = useState<'area' | 'candlestick'>('area');
    const [selectedSymbol, setSelectedSymbol] = useState<string>('TVC:KOSPI');
    
    const [indicesData, setIndicesData] = useState<IndexItem[]>(INDICES);
    
    useEffect(() => {
        // Fetch all market indices from Firestore
        const fetchMarketIndices = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, 'market_indices'));
                const marketData: Record<string, {
                    price?: number;
                    changeRate?: number;
                    net_individual?: number;
                    net_foreign?: number;
                    net_institution?: number;
                    basePrice?: string;
                    ttBuyingPrice?: string;
                    history?: { time: number; value: number }[];
                    history_v2?: {
                        '1m'?: { time: number; value: number }[];
                        '1d'?: { time: number; value: number }[];
                        '1mo'?: { time: number; value: number }[];
                    };
                }> = {};
                querySnapshot.forEach((doc) => {
                    marketData[doc.id] = doc.data();
                });

                setIndicesData(prev => prev.map(item => {
                    const data = marketData[item.id];
                    if (data) {
                        return {
                            ...item,
                            price: data.price ? data.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : item.price,
                            changePercent: data.changeRate !== undefined ? `${data.changeRate > 0 ? '+' : ''}${data.changeRate.toFixed(2)}%` : item.changePercent,
                            isUp: data.changeRate !== undefined ? data.changeRate >= 0 : item.isUp,
                            net_individual: data.net_individual,
                            net_foreign: data.net_foreign,
                            net_institution: data.net_institution,
                            basePrice: data.basePrice,
                            ttBuyingPrice: data.ttBuyingPrice,
                            history: data.history,
                            history_v2: data.history_v2
                        };
                    }
                    return item;
                }));
            } catch (error) {
                console.error("Error fetching market indices:", error);
            }
        };

        fetchMarketIndices();
    }, []);

    const selectedIndex = indicesData.find(idx => idx.id === selectedId) || indicesData[0];
    const isEn = i18n.language === 'en';

    // Step 2: 지수 카드 클릭 이벤트 처리 함수
    const handleCardClick = (idx: IndexItem) => {
        setSelectedId(idx.id);
        setSelectedSymbol(idx.symbol);
    };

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
                                {indicesData.map((idx) => (
                                    <button
                                        key={idx.id}
                                        onClick={() => handleCardClick(idx)}
                                        className={`flex flex-col px-5 py-4 rounded-xl transition-all duration-300 group border ${
                                            selectedId === idx.id
                                                ? 'bg-gradient-to-r from-finance-primary/10 to-transparent border-finance-primary/30 dark:border-finance-primary/40'
                                                : 'border-transparent hover:bg-gray-50 dark:hover:bg-slate-800/40'
                                        }`}
                                    >
                                        <div className="flex w-full items-center justify-between">
                                            <div className="flex flex-col text-left">
                                                <span className={`text-sm font-extrabold tracking-tight truncate transition-colors ${
                                                    selectedId === idx.id 
                                                        ? 'text-finance-primary dark:text-finance-secondary' 
                                                        : 'text-slate-800 dark:text-slate-200 group-hover:text-finance-primary dark:group-hover:text-finance-secondary'
                                                }`}>
                                                    {isEn ? idx.nameEn : idx.name}
                                                    <span className="ml-1 text-[9px] font-normal text-slate-400 opacity-60">
                                                        {isEn ? '15m delayed' : '15분 지연'}
                                                    </span>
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
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-sm font-black tracking-tight truncate transition-colors ${selectedId === idx.id ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-200'}`}>
                                                        {idx.price}
                                                    </span>
                                                    {selectedId === idx.id && (
                                                        <div className="w-1.5 h-1.5 rounded-full bg-finance-primary dark:bg-finance-secondary shadow-[0_0_8px_rgba(59,130,246,0.6)] animate-pulse" />
                                                    )}
                                                </div>
                                                <div className={`flex items-center gap-1 text-[10px] font-bold mt-0.5 ${idx.isUp ? 'text-rose-500' : 'text-blue-500'}`}>
                                                    <span>{idx.isUp ? '▲' : '▼'}</span>
                                                    <span>{idx.changePercent}</span>
                                                </div>
                                            </div>
                                        </div>
                                        {idx.net_individual !== undefined && (
                                            <div className="w-full mt-3 pt-3 border-t border-gray-100 dark:border-gray-800/60 flex items-center justify-between text-[10px] font-medium tracking-wide">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-gray-500 dark:text-gray-400">{isEn ? 'Ind' : '개인'}:</span>
                                                    <span className={idx.net_individual > 0 ? "text-rose-500" : "text-blue-500"}>
                                                        {idx.net_individual > 0 ? '+' : ''}{idx.net_individual.toLocaleString()}{isEn ? 'B' : '억'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-gray-500 dark:text-gray-400">{isEn ? 'For' : '외국인'}:</span>
                                                    <span className={idx.net_foreign && idx.net_foreign > 0 ? "text-rose-500" : "text-blue-500"}>
                                                        {idx.net_foreign && idx.net_foreign > 0 ? '+' : ''}{idx.net_foreign?.toLocaleString()}{isEn ? 'B' : '억'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-gray-500 dark:text-gray-400">{isEn ? 'Inst' : '기관'}:</span>
                                                    <span className={idx.net_institution && idx.net_institution > 0 ? "text-rose-500" : "text-blue-500"}>
                                                        {idx.net_institution && idx.net_institution > 0 ? '+' : ''}{idx.net_institution?.toLocaleString()}{isEn ? 'B' : '억'}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                        {idx.basePrice && (
                                            <div className="w-full mt-3 pt-3 border-t border-gray-100 dark:border-gray-800/60 flex items-center justify-between text-[10px] font-medium tracking-wide">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-gray-500 dark:text-gray-400">{isEn ? 'Base Rate' : '기준환율'}:</span>
                                                    <span className="text-slate-900 dark:text-white font-bold">
                                                        {idx.basePrice}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-gray-500 dark:text-gray-400">{isEn ? 'T.T Buy' : '전신환매입'}:</span>
                                                    <span className="text-emerald-500">
                                                        {idx.ttBuyingPrice || (parseFloat(idx.basePrice.replace(/,/g, '')) * 0.9903).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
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
                                            {selectedSymbol}
                                        </span>
                                    </div>
                                    <div className="flex items-baseline gap-2">
                                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 pl-1">
                                            {isEn ? 'Real-time interactive chart' : '실시간 인터랙티브 차트'}
                                        </p>
                                        <span className="text-[10px] text-slate-500 font-medium">15분 지연됨</span>
                                    </div>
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

                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-baseline gap-3">
                                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{isEn ? selectedIndex.nameEn : selectedIndex.name}</h2>
                                    <span className="text-xs text-slate-500">15분 지연됨</span>
                                </div>
                                <div className="flex bg-slate-800/50 p-1 rounded-lg border border-slate-700/50">
                                    {(['area', 'candlestick'] as const).map((type) => (
                                        <button
                                            key={type}
                                            onClick={() => setChartType(type)}
                                            className={`px-3 py-1.5 rounded-md text-[10px] font-medium transition-all duration-200 ${
                                                chartType === type 
                                                ? 'bg-finance-primary text-white shadow-lg' 
                                                : 'text-slate-400 hover:text-slate-200'
                                            }`}
                                        >
                                            {type === 'area' ? '선' : '캔들'}
                                        </button>
                                    ))}
                                    <div className="w-px h-4 bg-slate-700/50 mx-1 self-center" />
                                    {(['1m', '1d', '1mo'] as const).map((interval) => (
                                        <button
                                            key={interval}
                                            onClick={() => setSelectedInterval(interval)}
                                            className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
                                                selectedInterval === interval 
                                                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' 
                                                : 'text-slate-400 hover:text-slate-200'
                                            }`}
                                        >
                                            {interval === '1m' ? '분봉' : interval === '1d' ? '일봉' : '월봉'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex-1 rounded-[1.5rem] overflow-hidden border border-gray-100 dark:border-gray-800 bg-white dark:bg-[#131722] p-4">
                                {selectedIndex.history_v2 && selectedIndex.history_v2[selectedInterval] && selectedIndex.history_v2[selectedInterval]!.length > 0 ? (
                                    <BeautifulChart 
                                        data={selectedIndex.history_v2[selectedInterval] as any} 
                                        height={500}
                                        chartType={chartType}
                                    />
                                ) : selectedIndex.history && selectedIndex.history.length > 0 ? (
                                    <BeautifulChart 
                                        data={selectedIndex.history as any} 
                                        height={500}
                                    />
                                ) : (
                                    <div className="w-full h-full min-h-[500px] flex items-center justify-center text-slate-400">
                                        {isEn ? 'Loading chart data...' : '차트 데이터를 불러오는 중...'}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
