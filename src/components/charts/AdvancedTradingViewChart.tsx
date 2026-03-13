import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createChart, ColorType, CandlestickSeries, AreaSeries, HistogramSeries, CrosshairMode } from 'lightweight-charts';

interface MarketChartProps {
    symbol: string;
    indexName: string;
    initialData?: { date: string; price: number }[];
}

// 분봉/일봉/주봉 등 시간 단위 타입
type TimeframeKey = '1m' | '5m' | '15m' | '1h' | '1D' | '1W';

interface TimeframeOption {
    key: TimeframeKey;
    label: string;
}

// 모의 캔들 데이터 생성 (실제 API 연동 전 데모용)
function generateMockCandleData(symbol: string, timeframe: TimeframeKey) {
    const now = new Date();
    const data: { time: string; open: number; high: number; low: number; close: number; volume: number }[] = [];

    // 심볼별 기본값 설정
    let basePrice = 2580;
    let volatility = 15;
    
    if (symbol.includes('KOSDAQ')) {
        basePrice = 845;
        volatility = 8;
    } else if (symbol.includes('101') || symbol.includes('201') || symbol.includes('Night') || symbol.includes('FUT')) {
        basePrice = 345;
        volatility = 4;
    } else if (symbol.includes('IXIC') || symbol.includes('NASDAQ')) {
        basePrice = 16200;
        volatility = 100;
    } else if (symbol.includes('SPX') || symbol.includes('S&P')) {
        basePrice = 5100;
        volatility = 30;
    } else if (symbol.includes('NKY') || symbol.includes('NIKEI')) {
        basePrice = 38500;
        volatility = 200;
    } else if (symbol.includes('CL1') || symbol.includes('OIL')) {
        basePrice = 78;
        volatility = 1;
    } else if (symbol.includes('USDKRW')) {
        basePrice = 1330;
        volatility = 5;
    } else if (symbol.includes('BTC')) {
        basePrice = 64000;
        volatility = 1000;
    }

    // 시간 단위에 따른 데이터 포인트 수와 간격
    let count = 100;
    let intervalMs = 24 * 60 * 60 * 1000; // 1일
    if (timeframe === '1m') { count = 120; intervalMs = 60 * 1000; }
    else if (timeframe === '5m') { count = 100; intervalMs = 5 * 60 * 1000; }
    else if (timeframe === '15m') { count = 80; intervalMs = 15 * 60 * 1000; }
    else if (timeframe === '1h') { count = 100; intervalMs = 60 * 60 * 1000; }
    else if (timeframe === '1D') { count = 200; intervalMs = 24 * 60 * 60 * 1000; }
    else if (timeframe === '1W') { count = 100; intervalMs = 7 * 24 * 60 * 60 * 1000; }

    let price = basePrice;
    for (let i = count; i >= 0; i--) {
        const time = new Date(now.getTime() - i * intervalMs);
        const change = (Math.random() - 0.48) * volatility;
        const open = price;
        const close = price + change;
        const high = Math.max(open, close) + Math.random() * volatility * 0.5;
        const low = Math.min(open, close) - Math.random() * volatility * 0.5;
        const volume = Math.floor(Math.random() * 1000000 + 500000);
        price = close;

        let timeStr: string;
        if (timeframe === '1D' || timeframe === '1W') {
            timeStr = `${time.getFullYear()}-${String(time.getMonth() + 1).padStart(2, '0')}-${String(time.getDate()).padStart(2, '0')}`;
        } else {
            timeStr = `${time.getFullYear()}-${String(time.getMonth() + 1).padStart(2, '0')}-${String(time.getDate()).padStart(2, '0')}`;
        }

        data.push({
            time: timeStr,
            open: Math.round(open * 100) / 100,
            high: Math.round(high * 100) / 100,
            low: Math.round(low * 100) / 100,
            close: Math.round(close * 100) / 100,
            volume
        });
    }

    // 중복 time 제거 (같은 날짜는 마지막 값만 유지)
    const uniqueMap = new Map<string, typeof data[0]>();
    data.forEach(d => uniqueMap.set(d.time, d));
    return Array.from(uniqueMap.values()).sort((a, b) => a.time.localeCompare(b.time));
}

/**
 * 종합지수 차트 - lightweight-charts 기반
 * TradingView 위젯은 KRX 심볼을 무료 버전에서 지원하지 않으므로
 * 기존 ETF 모달과 동일한 lightweight-charts 라이브러리를 사용합니다.
 */
export default function MarketChart({ symbol, indexName, initialData }: MarketChartProps) {
    const { t } = useTranslation();
    const containerRef = useRef<HTMLDivElement>(null);
    const [activeTimeframe, setActiveTimeframe] = useState<TimeframeKey>('1D');
    const [chartType, setChartType] = useState<'candle' | 'area'>('candle');

    const timeframes: TimeframeOption[] = [
        { key: '1m', label: '1분' },
        { key: '5m', label: '5분' },
        { key: '15m', label: '15분' },
        { key: '1h', label: '1시간' },
        { key: '1D', label: '일봉' },
        { key: '1W', label: '주봉' },
    ];

    useEffect(() => {
        if (!containerRef.current) return;

        const data = (initialData && activeTimeframe === '1D') ? initialData.map(d => {
            let timeStr = d.date;
            if (timeStr.includes('T')) timeStr = timeStr.split('T')[0];
            if (/^\d{4}-\d{2}$/.test(timeStr)) timeStr = timeStr + '-01';
            return {
                time: timeStr,
                open: d.price,
                high: d.price * 1.02,
                low: d.price * 0.98,
                close: d.price,
                volume: Math.floor(Math.random() * 1000000)
            };
        }).sort((a, b) => a.time.localeCompare(b.time)) : generateMockCandleData(symbol, activeTimeframe);

        const chart = createChart(containerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: '#131722' },
                textColor: '#9ca3af',
            },
            grid: {
                vertLines: { color: 'rgba(42, 46, 57, 0.4)' },
                horzLines: { color: 'rgba(42, 46, 57, 0.4)' },
            },
            rightPriceScale: {
                borderVisible: false,
                scaleMargins: { top: 0.1, bottom: 0.25 },
            },
            timeScale: {
                borderVisible: false,
                timeVisible: activeTimeframe !== '1D' && activeTimeframe !== '1W',
                secondsVisible: false,
                fixLeftEdge: true,
                fixRightEdge: true,
            },
            crosshair: {
                mode: CrosshairMode.Normal,
                vertLine: { width: 1, color: 'rgba(156, 163, 175, 0.4)', style: 3 },
                horzLine: { width: 1, color: 'rgba(156, 163, 175, 0.4)', style: 3 },
            },
            handleScroll: true,
            handleScale: true,
        });

        if (chartType === 'candle') {
            const candleSeries = chart.addSeries(CandlestickSeries, {
                upColor: '#ef4444',       // 한국식: 상승=빨강
                downColor: '#3b82f6',     // 하락=파랑
                borderUpColor: '#ef4444',
                borderDownColor: '#3b82f6',
                wickUpColor: '#ef4444',
                wickDownColor: '#3b82f6',
            });
            candleSeries.setData(data);

            // 거래량 시리즈
            const volumeSeries = chart.addSeries(HistogramSeries, {
                priceFormat: { type: 'volume' },
                priceScaleId: '',
            });
            volumeSeries.priceScale().applyOptions({
                scaleMargins: { top: 0.8, bottom: 0 },
            });
            volumeSeries.setData(data.map(d => ({
                time: d.time,
                value: d.volume,
                color: d.close >= d.open ? 'rgba(239, 68, 68, 0.3)' : 'rgba(59, 130, 246, 0.3)',
            })));
        } else {
            const areaSeries = chart.addSeries(AreaSeries, {
                lineColor: '#3b82f6',
                topColor: 'rgba(59, 130, 246, 0.4)',
                bottomColor: 'rgba(59, 130, 246, 0.02)',
                lineWidth: 2,
            });
            areaSeries.setData(data.map(d => ({ time: d.time, value: d.close })));
        }

        chart.timeScale().fitContent();

        const handleResize = () => {
            if (containerRef.current) {
                chart.applyOptions({
                    width: containerRef.current.clientWidth,
                    height: containerRef.current.clientHeight,
                });
            }
        };
        window.addEventListener('resize', handleResize);

        // 초기 사이즈 맞춤
        setTimeout(() => {
            handleResize();
            chart.timeScale().fitContent();
        }, 50);

        return () => {
            window.removeEventListener('resize', handleResize);
            chart.remove();
        };
    }, [symbol, activeTimeframe, chartType]);

    return (
        <div className="w-full bg-[#131722] rounded-2xl border border-gray-800 shadow-sm overflow-hidden">
            {/* 툴바 */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-[#1e222d]">
                <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-white">{indexName}</span>
                    <span className="text-xs text-gray-500">{symbol}</span>
                </div>
                <div className="flex items-center gap-2">
                    {/* 차트 타입 전환 */}
                    <div className="flex bg-gray-800 rounded-lg p-0.5 mr-2">
                        <button
                            onClick={() => setChartType('candle')}
                            className={`px-2 py-1 text-[10px] font-bold rounded-md transition-all ${
                                chartType === 'candle'
                                    ? 'bg-finance-primary text-white'
                                    : 'text-gray-400 hover:text-white'
                            }`}
                        >
                            {t('chart.candle', '캔들')}
                        </button>
                        <button
                            onClick={() => setChartType('area')}
                            className={`px-2 py-1 text-[10px] font-bold rounded-md transition-all ${
                                chartType === 'area'
                                    ? 'bg-finance-primary text-white'
                                    : 'text-gray-400 hover:text-white'
                            }`}
                        >
                            {t('chart.line', '라인')}
                        </button>
                    </div>

                    {/* 시간 단위 버튼 */}
                    <div className="flex bg-gray-800 rounded-lg p-0.5">
                        {timeframes.map(tf => (
                            <button
                                key={tf.key}
                                onClick={() => setActiveTimeframe(tf.key)}
                                className={`px-2 py-1 text-[10px] font-bold rounded-md transition-all ${
                                    activeTimeframe === tf.key
                                        ? 'bg-finance-primary text-white'
                                        : 'text-gray-400 hover:text-white'
                                }`}
                            >
                                {tf.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* 차트 영역 */}
            <div ref={containerRef} className="w-full h-[500px]" />
        </div>
    );
}
