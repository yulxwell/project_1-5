import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import LineChart from '../charts/LineChart';

export default function SavingsCalculator() {
    const { t, i18n } = useTranslation();

    const [monthly, setMonthly] = useState<number>(1000000); // 100만원
    const [rate, setRate] = useState<number>(10.0); // 10.0% (수익률)
    const [period, setPeriod] = useState<number>(10); // 10년
    const [isTaxExempt, setIsTaxExempt] = useState<boolean>(false);

    // 복리 계산 로직 (월 복리 기준 시뮬레이션)
    const calculateGrowth = () => {
        let currentBalance = 0;
        let cumulativePrincipal = 0;
        const monthlyRate = rate / 100 / 12;
        const months = period * 12;
        const data = [];

        for (let i = 1; i <= months; i++) {
            currentBalance = (currentBalance + monthly) * (1 + monthlyRate);
            cumulativePrincipal += monthly;
            if (i % 12 === 0 || i === months) {
                data.push({
                    date: `${i / 12}년`,
                    price: Math.floor(currentBalance)
                });
            }
        }

        const totalInterest = currentBalance - cumulativePrincipal;
        const taxRate = isTaxExempt ? 0 : 0.154;
        const taxAmount = totalInterest * taxRate;
        const afterTaxInterest = totalInterest - taxAmount;
        const finalValue = cumulativePrincipal + afterTaxInterest;

        return { 
            data, 
            finalValue, 
            totalPrincipal: cumulativePrincipal, 
            totalInterest,
            taxAmount,
            afterTaxInterest
        };
    };

    const { data: growthData, finalValue, totalPrincipal, totalInterest, taxAmount, afterTaxInterest } = calculateGrowth();

    const formatCurrency = (val: number) => {
        return i18n.language === 'ko'
            ? `₩${Math.floor(val).toLocaleString()}`
            : `$${val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    return (
        <div className="flex flex-col xl:flex-row gap-8 items-start w-full animate-fade-in">
            <div className="w-full xl:w-[400px] shrink-0 bg-white dark:bg-finance-surface p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    </div>
                    <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">{t('savings_calc.title')}</h2>
                </div>

                <div className="space-y-5">
                    <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">{t('savings_calc.monthly_contribution')}</label>
                        <input
                            type="number"
                            value={monthly}
                            onChange={(e) => setMonthly(Number(e.target.value))}
                            className="w-full px-4 py-2.5 bg-gray-50 dark:bg-finance-background border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-finance-primary transition-all"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">{t('savings_calc.interest_rate')}</label>
                        <input
                            type="number"
                            step="0.1"
                            value={rate}
                            onChange={(e) => setRate(Number(e.target.value))}
                            className="w-full px-4 py-2.5 bg-gray-50 dark:bg-finance-background border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-finance-primary transition-all"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">{t('savings_calc.period')}</label>
                        <div className="flex items-center gap-4">
                            <input
                                type="range"
                                min="1" max="30"
                                value={period}
                                onChange={(e) => setPeriod(Number(e.target.value))}
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-finance-primary"
                            />
                            <span className="text-lg font-black text-finance-primary w-16 text-right">{period}년</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-800/30">
                        <div>
                            <p className="text-sm font-bold text-gray-900 dark:text-white">{t('dashboard.tax_exempt')}</p>
                            <p className="text-[10px] text-gray-500">{t('dashboard.tax_exempt_desc')}</p>
                        </div>
                        <button
                            onClick={() => setIsTaxExempt(!isTaxExempt)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${isTaxExempt ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                        >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isTaxExempt ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex flex-col gap-6 w-full">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-finance-surface p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
                        <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">{t('savings_calc.total_principal')}</p>
                        <h3 className="text-2xl lg:text-3xl font-black mt-2 text-gray-900 dark:text-white truncate">{formatCurrency(totalPrincipal)}</h3>
                    </div>

                    <div className="bg-white dark:bg-finance-surface p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
                        <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                            {isTaxExempt ? t('savings_calc.total_interest') : t('dashboard.after_tax_earnings')}
                        </p>
                        <h3 className="text-2xl lg:text-3xl font-black mt-2 text-blue-500 truncate">{formatCurrency(afterTaxInterest)}</h3>
                        {!isTaxExempt && (
                            <p className="text-[10px] text-red-400 mt-1 font-medium">{t('dashboard.total_tax')}: {formatCurrency(taxAmount)}</p>
                        )}
                    </div>

                    <div className="bg-gradient-to-br from-gray-900 to-slate-800 dark:from-finance-surface dark:to-slate-900 p-6 rounded-2xl border border-gray-800 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl -mr-16 -mt-16"></div>
                        <p className="text-[11px] font-bold text-blue-400/80 uppercase tracking-widest">{t('savings_calc.final_value')}</p>
                        <h3 className="text-2xl lg:text-3xl font-black mt-2 text-white truncate">{formatCurrency(finalValue)}</h3>
                    </div>
                </div>

                <div className="bg-white dark:bg-finance-surface p-8 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm min-h-[400px]">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                        <svg className="w-5 h-5 text-finance-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                        {t('dashboard.simulation')}
                    </h3>
                    <div className="h-[300px] w-full">
                        <LineChart 
                            labels={growthData.map(d => d.date)}
                            datasets={[{
                                label: t('savings_calc.final_value'),
                                data: growthData.map(d => d.price),
                                color: '#3B82F6'
                            }]}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
