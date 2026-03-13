import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { createChart, ColorType, AreaSeries } from 'lightweight-charts';

interface HistoricalData {
    date: string;
    price: number;
}

interface TradingViewInlineChartProps {
    symbol?: string;
    market: 'US' | 'KR';
    data?: HistoricalData[];
    height?: number;
}

export default function TradingViewInlineChart({ market, data, height = 300 }: TradingViewInlineChartProps) {
    const { i18n } = useTranslation();
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const isDark = document.documentElement.classList.contains('dark');

    useEffect(() => {
        if (!chartContainerRef.current || !data || data.length === 0) return;

        let chart: ReturnType<typeof createChart> | null = null;
        let handleResize: (() => void) | null = null;

        try {
            // lightweight-charts는 'YYYY-MM-DD' 형식 필수
            const chartData = data.map(item => {
                let timeStr = item.date;
                if (timeStr.includes('T')) {
                    timeStr = timeStr.split('T')[0];
                }
                // 'YYYY-MM' 같은 불완전한 형식 보정
                if (/^\d{4}-\d{2}$/.test(timeStr)) {
                    timeStr = timeStr + '-01';
                }
                return {
                    time: timeStr,
                    value: item.price
                };
            }).sort((a, b) => a.time.localeCompare(b.time));

            // 중복 time 제거 (마지막 값 유지)
            const uniqueMap = new Map<string, typeof chartData[0]>();
            chartData.forEach(d => uniqueMap.set(d.time, d));
            const uniqueData = Array.from(uniqueMap.values()).sort((a, b) => a.time.localeCompare(b.time));

            if (uniqueData.length === 0) return;

            // Theme colors
            const backgroundColor = 'transparent';
            const textColor = isDark ? '#d1d5db' : '#374151';
            const gridColor = isDark ? 'rgba(55, 65, 81, 0.4)' : 'rgba(229, 231, 235, 0.4)';
            const lineColor = market === 'KR' ? '#3b82f6' : '#10b981';
            const topColor = market === 'KR' ? 'rgba(59, 130, 246, 0.4)' : 'rgba(16, 185, 129, 0.4)';
            const bottomColor = market === 'KR' ? 'rgba(59, 130, 246, 0.05)' : 'rgba(16, 185, 129, 0.05)';

            chart = createChart(chartContainerRef.current, {
                layout: {
                    background: { type: ColorType.Solid, color: backgroundColor },
                    textColor: textColor,
                },
                localization: {
                    locale: i18n.language === 'ko' ? 'ko-KR' : 'en-US',
                },
                grid: {
                    vertLines: { color: gridColor },
                    horzLines: { color: gridColor },
                },
                rightPriceScale: {
                    borderVisible: false,
                },
                timeScale: {
                    borderVisible: false,
                    timeVisible: true,
                    secondsVisible: false,
                    fixLeftEdge: true,
                    tickMarkFormatter: (time: any) => {
                        let date: Date;
                        if (typeof time === 'string') {
                            date = new Date(time);
                        } else if (typeof time === 'number') {
                            date = new Date(time * 1000);
                        } else if (time && typeof time.year === 'number') {
                            date = new Date(time.year, time.month - 1, time.day);
                        } else {
                            return '';
                        }

                        if (isNaN(date.getTime())) return '';
                        
                        return i18n.language === 'ko' ? 
                            `${date.getFullYear()}.${date.getMonth() + 1}` : 
                            `${date.getMonth() + 1}/${date.getFullYear().toString().slice(2)}`;
                    }
                },
                crosshair: {
                    vertLine: {
                        width: 1,
                        color: isDark ? '#4b5563' : '#9ca3af',
                        style: 3,
                    },
                    horzLine: {
                        width: 1,
                        color: isDark ? '#4b5563' : '#9ca3af',
                        style: 3,
                    },
                },
                handleScroll: false,
                handleScale: false,
            });

            const newSeries = chart.addSeries(AreaSeries, {
                lineColor: lineColor,
                topColor: topColor,
                bottomColor: bottomColor,
                lineWidth: 2,
            });

            newSeries.setData(uniqueData as any);
            chart.timeScale().fitContent();

            handleResize = () => {
                if (chartContainerRef.current && chart) {
                    chart.applyOptions({ width: chartContainerRef.current.clientWidth });
                }
            };

            window.addEventListener('resize', handleResize);

            const currentChart = chart;
            setTimeout(() => {
                if (chartContainerRef.current && currentChart) {
                    currentChart.applyOptions({ width: chartContainerRef.current.clientWidth });
                    currentChart.timeScale().fitContent();
                }
            }, 50);
        } catch (err) {
            console.warn('Chart render error:', err);
        }

        return () => {
            if (handleResize) window.removeEventListener('resize', handleResize);
            if (chart) { try { chart.remove(); } catch {} }
        };
    }, [data, market, isDark]);

    return (
        <div 
            className="w-full relative rounded-xl overflow-hidden" 
            style={{ height: `${height}px` }}
            ref={chartContainerRef}
        >
            {(!data || data.length === 0) && (
                <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-400">
                    No active chart data available
                </div>
            )}
        </div>
    );
}
