import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface MarketChartProps {
    symbol: string;
    indexName: string;
    initialData?: { date: string; price: number }[];
}

export default function MarketChart({ symbol, indexName }: MarketChartProps) {
    const { i18n } = useTranslation();

    // 다크 모드 감지 (html 태그의 class 확인)
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        setIsDark(document.documentElement.classList.contains('dark'));
        
        // 추가로 다크모드 변경을 감지해야 한다면 MutationObserver 활용 (선택사항)
        const observer = new MutationObserver(() => {
            setIsDark(document.documentElement.classList.contains('dark'));
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        return () => observer.disconnect();
    }, []);



    // 2. 스크립트 기반 위젯 대신 iframe 임베드 방식 사용 (호환성 및 디자인 최적화)
    const iframeUrl = `https://s.tradingview.com/widgetembed/?symbol=${encodeURIComponent(symbol)}&interval=D&hidesidetoolbar=1&hidetoptoolbar=0&symboledit=1&saveimage=1&toolbarbg=${isDark ? '131722' : 'f1f3f6'}&studies=[]&theme=${isDark ? 'dark' : 'light'}&style=3&timezone=Etc%2FUTC&studies_overrides={}&overrides={}&enabled_features=[]&disabled_features=[]&locale=${i18n.language === 'ko' ? 'ko' : 'en'}&utm_source=localhost&utm_medium=widget&utm_campaign=chart&utm_term=${encodeURIComponent(symbol)}`;

    return (
        <div className="w-full h-full min-h-[500px] flex flex-col bg-white dark:bg-[#131722] rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
            {/* 상단 타이틀바 */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-[#1e222d] shrink-0">
                <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-tight">{indexName}</span>
                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-gray-800 px-2 py-0.5 rounded">{symbol}</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                    <span className="text-[10px] text-gray-500 uppercase tracking-widest font-black">Live Chart</span>
                </div>
            </div>

            {/* iframe 기반 차트 영역 */}
            <div className="w-full flex-1 relative" style={{ height: "calc(100% - 45px)" }}>
                <iframe
                    key={symbol + (isDark ? 'dark' : 'light')} 
                    src={iframeUrl}
                    style={{ width: '100%', height: '100%', border: 'none' }}
                    title="TradingView Chart"
                    allowFullScreen
                />
            </div>
        </div>
    );
}
