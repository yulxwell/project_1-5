import React from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useDarkMode } from '../../hooks/useDarkMode';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

interface ChartDataset {
    label: string;
    data: number[];
    color: string;
}

interface LineChartProps {
    labels: string[];
    datasets: ChartDataset[];
    stacked?: boolean;
}

export default function LineChart({ labels, datasets, stacked = false }: LineChartProps) {
    const { isDark } = useDarkMode();

    const textColor = isDark ? '#94A3B8' : '#64748B'; // slate-400 / slate-500
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

    const chartData = {
        labels: labels,
        datasets: datasets.map(ds => ({
            label: ds.label,
            data: ds.data,
            borderColor: ds.color,
            backgroundColor: (context: any) => {
                if (typeof window !== 'undefined' && context.chart.ctx) {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
                    gradient.addColorStop(0, `${ds.color}40`);
                    gradient.addColorStop(1, `${ds.color}00`);
                    return gradient;
                }
                return `${ds.color}20`;
            },
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 5,
            fill: true,
            tension: 0.4,
        })),
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { 
                display: datasets.length > 1,
                position: 'top' as const,
                align: 'end' as const,
                labels: {
                    color: textColor,
                    boxWidth: 12,
                    usePointStyle: true,
                    font: { size: 11, weight: 'bold' as any }
                }
            },
            tooltip: {
                mode: 'index' as const,
                intersect: false,
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                titleColor: isDark ? '#F8FAFC' : '#0F172A',
                bodyColor: isDark ? '#E2E8F0' : '#475569',
                borderColor: isDark ? '#334155' : '#E2E8F0',
                borderWidth: 1,
                padding: 10,
                usePointStyle: true,
            },
        },
        scales: {
            x: {
                grid: { display: false, drawBorder: false },
                ticks: { color: textColor, maxTicksLimit: 6, font: { family: 'inherit' } },
            },
            y: {
                stacked: stacked,
                grid: { color: gridColor, borderDash: [4, 4], drawBorder: false },
                ticks: {
                    color: textColor,
                    font: { family: 'inherit' },
                    callback: function (value: any) {
                        if (value >= 100000000) return (value / 100000000).toFixed(1) + '억';
                        if (value >= 1000000) return (value / 10000).toFixed(0) + '만';
                        return value.toLocaleString();
                    }
                },
            },
        },
        interaction: {
            mode: 'nearest' as const,
            axis: 'x' as const,
            intersect: false,
        },
    };

    return (
        <div className="w-full h-full min-h-[300px]">
            <Line data={chartData} options={options} />
        </div>
    );
}
