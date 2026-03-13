import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import LineChart from '../charts/LineChart';

export default function DividendReinvestmentCalculator() {
    const { t, i18n } = useTranslation();

    const [initial, setInitial] = useState<number>(10000000); // 1000만원
    const [monthly, setMonthly] = useState<number>(1000000); // 100만원
    const [divYield, setDivYield] = useState<number>(4.0); // 4.0% 배당률
    const [growth, setGrowth] = useState<number>(5.0); // 5.0% 주가 상승률
    const [period, setPeriod] = useState<number>(10); // 10년
    const [reinvest, setReinvest] = useState<boolean>(true); // 재투자 여부

    const TAX_RATE = 0.154; // 15.4% 배당 소득세

    const calculateReinvestment = () => {
        let totalSharesValue = initial;
        let baseSharesValue = initial; // 재투자 없는 시나리오 (기본 성장)
        let cumulativeDividends = 0;
        let cumulativeContribution = initial;
        const months = period * 12;
        
        const labels = ['0년'];
        const baseData = [initial];
        const bonusData = [0];

        const monthlyGrowth = growth / 100 / 12;
        const monthlyDivYield = divYield / 100 / 12;

        for (let i = 1; i <= months; i++) {
            // 1. 주가 상승 반영
            totalSharesValue = totalSharesValue * (1 + monthlyGrowth);
            baseSharesValue = baseSharesValue * (1 + monthlyGrowth);
            
            // 2. 월 적립액 추가
            totalSharesValue += monthly;
            baseSharesValue += monthly;
            cumulativeContribution += monthly;

            // 3. 배당금 발생 (세후)
            const monthlyDividend = totalSharesValue * monthlyDivYield * (1 - TAX_RATE);
            const baseDividend = baseSharesValue * monthlyDivYield * (1 - TAX_RATE);
            cumulativeDividends += monthlyDividend;

            // 4. 재투자 여부에 따른 처리
            if (reinvest) {
                totalSharesValue += monthlyDividend;
            }

            if (i % 12 === 0 || i === months) {
                labels.push(`${i / 12}년`);
                baseData.push(Math.round(baseSharesValue + (reinvest ? 0 : cumulativeDividends)));
                bonusData.push(reinvest ? Math.round(totalSharesValue - baseSharesValue) : 0);
            }
        }

        return { 
            labels, 
            baseData, 
            bonusData, 
            finalValue: totalSharesValue + (reinvest ? 0 : cumulativeDividends), 
            cumulativeContribution, 
            cumulativeDividends 
        };
    };

    const { labels, baseData, bonusData, finalValue, cumulativeContribution, cumulativeDividends } = calculateReinvestment();

    const formatCurrency = (val: number) => {
        return i18n.language === 'ko'
            ? `₩${Math.floor(val).toLocaleString()}`
            : `$${val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    };

    return (
        <div className="flex flex-col xl:flex-row gap-8 items-start w-full animate-fade-in">
            <div className="w-full xl:w-[400px] shrink-0 bg-white dark:bg-finance-surface p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-lg">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    </div>
                    <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">{t('dividend_calc.title')}</h2>
                </div>

                <div className="space-y-5">
                    <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">{t('dividend_calc.initial_investment')}</label>
                        <input
                            type="number"
                            value={initial}
                            onChange={(e) => setInitial(Number(e.target.value))}
                            className="w-full px-4 py-2.5 bg-gray-50 dark:bg-finance-background border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-finance-primary transition-all"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">{t('dividend_calc.monthly_add')}</label>
                        <input
                            type="number"
                            value={monthly}
                            onChange={(e) => setMonthly(Number(e.target.value))}
                            className="w-full px-4 py-2.5 bg-gray-50 dark:bg-finance-background border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-finance-primary transition-all"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">{t('dividend_calc.div_yield')}</label>
                            <input
                                type="number"
                                step="0.1"
                                value={divYield}
                                onChange={(e) => setDivYield(Number(e.target.value))}
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-finance-background border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-finance-primary transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">{t('dividend_calc.growth_rate')}</label>
                            <input
                                type="number"
                                step="0.1"
                                value={growth}
                                onChange={(e) => setGrowth(Number(e.target.value))}
                                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-finance-background border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-finance-primary transition-all"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">{t('dividend_calc.period')}</label>
                        <div className="flex items-center gap-4">
                            <input
                                type="range"
                                min="1" max="40"
                                value={period}
                                onChange={(e) => setPeriod(Number(e.target.value))}
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-finance-primary"
                            />
                            <span className="text-lg font-black text-finance-primary w-16 text-right">{period}년</span>
                        </div>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-100 dark:border-gray-700">
                        <div>
                            <p className="text-sm font-bold text-gray-900 dark:text-white">{t('dividend_calc.reinvest')}</p>
                            <p className="text-[10px] text-gray-500 underline decoration-finance-primary/30">{t('dividend_calc.reinvest_desc')}</p>
                        </div>
                        <button
                            onClick={() => setReinvest(!reinvest)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${reinvest ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                        >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${reinvest ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex flex-col gap-6 w-full">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-finance-surface p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
                        <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">{t('dividend_calc.total_principal')}</p>
                        <h3 className="text-2xl lg:text-3xl font-black mt-2 text-gray-900 dark:text-white truncate">{formatCurrency(cumulativeContribution)}</h3>
                    </div>

                    <div className="bg-white dark:bg-finance-surface p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
                        <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">{t('dividend_calc.total_dividend')}</p>
                        <h3 className="text-2xl lg:text-3xl font-black mt-2 text-emerald-500 truncate">{formatCurrency(cumulativeDividends)}</h3>
                    </div>

                    <div className="bg-gradient-to-br from-gray-900 to-slate-800 dark:from-finance-surface dark:to-slate-900 p-6 rounded-2xl border border-gray-800 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/20 rounded-full blur-3xl -mr-16 -mt-16"></div>
                        <p className="text-[11px] font-bold text-emerald-400/80 uppercase tracking-widest">{t('dividend_calc.final_value')}</p>
                        <h3 className="text-2xl lg:text-3xl font-black mt-2 text-white truncate">{formatCurrency(finalValue)}</h3>
                    </div>
                </div>

                <div className="bg-white dark:bg-finance-surface p-8 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm min-h-[400px]">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                        <svg className="w-5 h-5 text-finance-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                        {t('dashboard.simulation')} ({t('etfTable.columns.price')}+{t('etfTable.columns.yield')})
                    </h3>
                    <div className="h-[300px] w-full">
                        <LineChart 
                            labels={labels}
                            stacked={true}
                            datasets={[
                                {
                                    label: t('dashboard.base_growth'),
                                    data: baseData,
                                    color: '#3B82F6' // Blue
                                },
                                {
                                    label: t('dashboard.reinvest_bonus'),
                                    data: bonusData,
                                    color: '#F59E0B' // Amber/Orange
                                }
                            ]}
                        />
                    </div>
                    <div className="mt-6 p-4 bg-emerald-50 dark:bg-emerald-900/10 rounded-xl border border-emerald-100 dark:border-emerald-800/30">
                        <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed font-medium">
                            {t('dividend_calc.disclaimer')}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
