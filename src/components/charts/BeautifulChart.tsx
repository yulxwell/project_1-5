import { useEffect, useRef, useMemo } from 'react';
import { 
    createChart,
    ColorType, 
    AreaSeries,
    CandlestickSeries, // Added CandlestickSeries
    type IChartApi, 
    type ISeriesApi,
    LineStyle,
    CrosshairMode,
    type AreaSeriesOptions,
    type CandlestickSeriesOptions, // Added CandlestickSeriesOptions
    type DeepPartial,
    type TimeChartOptions,
    type LineWidth,
    type UTCTimestamp,
    type SeriesType
} from 'lightweight-charts';
import { useDarkMode } from '../../hooks/useDarkMode';

interface ChartData {
    time: UTCTimestamp;
    value: number;
    open?: number;
    high?: number;
    low?: number;
    close?: number;
}

interface BeautifulChartProps {
    data: ChartData[];
    colors?: {
        backgroundColor?: string;
        lineColor?: string;
        textColor?: string;
        areaTopColor?: string;
        areaBottomColor?: string;
    };
    height?: number;
    autoScale?: boolean;
    chartType?: 'area' | 'candlestick';
}

export default function BeautifulChart({ 
    data, 
    colors = {}, 
    height = 300,
    autoScale = true,
    chartType = 'area'
}: BeautifulChartProps) {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const seriesRef = useRef<ISeriesApi<"Area" | "Candlestick"> | null>(null);
    const { isDark } = useDarkMode();

    // 1. Sort and validate data (Lightweight charts REQUIRES strictly increasing time)
    const sortedData = useMemo(() => {
        if (!data || !Array.isArray(data)) return [];
        
        return [...data]
            .filter(item => item && typeof item.time === 'number' && typeof item.value === 'number')
            .sort((a, b) => a.time - b.time)
            // Remove duplicates
            .filter((item, index, self) => index === 0 || item.time > self[index - 1].time);
    }, [data]);

    // Determine colors based on trend if not provided
    const isUp = sortedData.length >= 2 ? sortedData[sortedData.length - 1].value >= sortedData[0].value : true;
    const themeColor = isUp ? (isDark ? '#f43f5e' : '#e11d48') : (isDark ? '#3b82f6' : '#2563eb');

    useEffect(() => {
        if (!chartContainerRef.current) return;

        // Clean up any existing children to prevent "Assertion failed" on multiple inits
        while (chartContainerRef.current.firstChild) {
            chartContainerRef.current.removeChild(chartContainerRef.current.firstChild);
        }

        const handleResize = () => {
            chartRef.current?.applyOptions({ width: chartContainerRef.current!.clientWidth });
        };

        const chartOptions = {
            layout: {
                background: { type: ColorType.Solid, color: 'transparent' },
                textColor: isDark ? '#94a3b8' : '#64748b',
                fontFamily: 'Inter, sans-serif',
            },
            grid: {
                vertLines: { visible: false },
                horzLines: { 
                    color: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                    style: LineStyle.Dotted 
                },
            },
            crosshair: {
                mode: CrosshairMode.Normal,
                vertLine: {
                    width: 1 as LineWidth,
                    color: isDark ? '#475569' : '#cbd5e1',
                    labelBackgroundColor: isDark ? '#1e293b' : '#334155',
                },
                horzLine: {
                    width: 1 as LineWidth,
                    color: isDark ? '#475569' : '#cbd5e1',
                    labelBackgroundColor: isDark ? '#1e293b' : '#334155',
                },
            },
            rightPriceScale: {
                borderVisible: false,
                scaleMargins: {
                    top: 0.2,
                    bottom: 0.2,
                },
            },
            timeScale: {
                borderVisible: false,
                timeVisible: true,
                secondsVisible: false,
            },
            handleScroll: {
                mouseWheel: true,
                pressedMouseMove: true,
            },
            handleScale: {
                axisPressedMouseMove: true,
                mouseWheel: true,
                pinch: true,
            },
        };

        let chart: IChartApi | null = null;
        try {
            console.log("Creating chart with data:", sortedData);
            
            chart = createChart(chartContainerRef.current, {
                ...chartOptions,
                width: chartContainerRef.current.clientWidth,
                height: height,
            } as DeepPartial<TimeChartOptions>);

            let series: ISeriesApi<"Area" | "Candlestick"> | null = null;
            
            if (chart && chartType === 'candlestick') {
                series = chart.addSeries(CandlestickSeries, {
                    upColor: '#f43f5e',
                    downColor: '#3b82f6',
                    borderVisible: false,
                    wickUpColor: '#f43f5e',
                    wickDownColor: '#3b82f6',
                } as CandlestickSeriesOptions);
            } else if (chart) {
                series = chart.addSeries(AreaSeries, {
                    lineColor: colors.lineColor || themeColor,
                    topColor: colors.areaTopColor || `${themeColor}40`,
                    bottomColor: colors.areaBottomColor || `${themeColor}00`,
                    lineWidth: 2 as LineWidth,
                    priceFormat: {
                        type: 'price',
                        precision: 2,
                        minMove: 0.01,
                    },
                } as AreaSeriesOptions);
            }

            if (series && sortedData.length > 0) {
                console.log("Setting data to series:", sortedData);
                series.setData(sortedData as any);
            }
            
            if (chart && autoScale && sortedData.length > 0) {
                chart.timeScale().fitContent();
            }

            chartRef.current = chart;
            seriesRef.current = series;
        } catch (err) {
            console.error("Critical error in BeautifulChart initialization:", err);
        }

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            if (chart) chart.remove();
        };
    }, [sortedData, isDark, height, colors, themeColor, autoScale, chartType]);

    return (
        <div className="relative w-full group">
            <div ref={chartContainerRef} className="w-full" />
            
            {/* Custom Tooltip Overlay could be added here for a more premium look */}
            <div className="absolute top-2 left-2 pointer-events-none transition-opacity duration-300">
                <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isUp ? 'bg-rose-500/10 text-rose-500' : 'bg-blue-500/10 text-blue-500'}`}>
                        {isUp ? '▲' : '▼'} {sortedData.length > 0 ? sortedData[sortedData.length - 1].value.toLocaleString() : '0'}
                    </span>
                </div>
            </div>
        </div>
    );
}
