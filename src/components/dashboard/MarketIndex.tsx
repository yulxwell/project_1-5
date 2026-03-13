import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import MarketChart from '../charts/AdvancedTradingViewChart';

interface IndexInfo {
    id: string;
    name: string;
    value: string;
    change: string;
    percent: string;
    status: 'open' | 'closed' | 'waiting';
    isUp: boolean;
    symbol: string;
}

// 심볼은 lightweight-charts에서는 데이터 생성용으로만 사용
const SYMBOLS = {
    KOSPI: 'KRX:KOSPI',
    KOSDAQ: 'KRX:KOSDAQ',
    NIGHT: 'KRX:101V06',
};

export default function MarketIndex() {
    const { t } = useTranslation();
    const [selectedIndex, setSelectedIndex] = useState<string>('KOSPI');

    useEffect(() => {
        // 서울 시간 기준으로 기본 지수 결정
        const seoulDate = new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul' });
        const date = new Date(seoulDate);
        const hour = date.getHours();
        const minute = date.getMinutes();
        const currentTime = hour * 100 + minute;

        // 정규장 시간: 09:00 - 15:30
        const isMarketOpen = currentTime >= 900 && currentTime < 1530;

        if (!isMarketOpen) {
            setSelectedIndex('NIGHT');
        } else {
            setSelectedIndex('KOSPI');
        }
    }, []);

    const indices: IndexInfo[] = [
        {
            id: 'KOSPI',
            name: t('market_index.kospi'),
            value: '2,583.27',
            change: '+15.42',
            percent: '0.60%',
            status: 'open',
            isUp: true,
            symbol: SYMBOLS.KOSPI
        },
        {
            id: 'KOSDAQ',
            name: t('market_index.kosdaq'),
            value: '845.21',
            change: '-2.15',
            percent: '0.25%',
            status: 'open',
            isUp: false,
            symbol: SYMBOLS.KOSDAQ
        },
        {
            id: 'NIGHT',
            name: t('market_index.night_futures'),
            value: '342.15',
            change: '+0.45',
            percent: '0.13%',
            status: 'waiting',
            isUp: true,
            symbol: SYMBOLS.NIGHT
        }
    ];

    const selected = indices.find(i => i.id === selectedIndex) || indices[0];

    return (
        <div className="w-full mb-8">
            <div className="overflow-x-auto no-scrollbar mb-6">
                <div className="flex gap-4 min-w-max pb-2">
                    {indices.map((index) => (
                        <button
                            key={index.id}
                            onClick={() => setSelectedIndex(index.id)}
                            className={`bg-white dark:bg-finance-surface border p-4 rounded-2xl shadow-sm min-w-[200px] flex flex-col gap-2 transition-all text-left ${
                                selectedIndex === index.id
                                    ? 'border-finance-primary ring-2 ring-finance-primary/20 bg-finance-primary/5 dark:bg-finance-primary/10'
                                    : 'border-gray-200 dark:border-gray-800 hover:border-finance-primary/30'
                            }`}
                        >
                            <div className="flex justify-between items-center">
                                <span className={`text-xs font-bold uppercase tracking-wider ${
                                    selectedIndex === index.id ? 'text-finance-primary' : 'text-gray-500 dark:text-gray-400'
                                }`}>
                                    {index.name}
                                </span>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                                    index.status === 'open'
                                        ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
                                        : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                                }`}>
                                    {t(`market_index.status_${index.status}`)}
                                </span>
                            </div>
                            <div className="flex items-baseline gap-2">
                                <span className="text-xl font-black text-gray-900 dark:text-white">
                                    {index.value}
                                </span>
                            </div>
                            <div className={`flex items-center gap-1.5 text-sm font-bold ${
                                index.isUp ? 'text-rose-500' : 'text-blue-500'
                            }`}>
                                <span>{index.isUp ? '▲' : '▼'}</span>
                                <span>{index.change}</span>
                                <span>({index.percent})</span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            <MarketChart symbol={selected.symbol} indexName={selected.name} />
        </div>
    );
}
