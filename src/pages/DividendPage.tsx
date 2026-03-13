import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import SavingsCalculator from '../components/calculator/SavingsCalculator';
import DepositCalculator from '../components/calculator/DepositCalculator';
import DividendReinvestmentCalculator from '../components/calculator/DividendReinvestmentCalculator';

export default function DividendPage() {
    const { t } = useTranslation();
    const [calcType, setCalcType] = useState<'savings' | 'deposit' | 'dividend'>('savings');

    const getTitle = () => {
        switch(calcType) {
            case 'savings': return '적립식 계산기';
            case 'deposit': return '거치식 계산기';
            case 'dividend': return '배당 재투자 계산기';
            default: return '금융 계산기';
        }
    };

    return (
        <div className="animate-fade-in">
            <Helmet>
                <title>{getTitle()} - ETF Dash</title>
            </Helmet>

            <div className="mb-8">
                <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                    {t('dashboard.investment_calc', '투자 계산기')} & {t('dashboard.simulation', '복리 시뮬레이션')}
                </h1>
                <p className="mt-2 text-gray-500 dark:text-finance-muted font-medium">
                    {t('dashboard.calc_desc', '투자 원금과 수익률을 입력하여 미래 자산의 성장 가치를 미리 확인해 보세요.')}
                </p>
            </div>

            <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-xl w-fit mb-8 overflow-x-auto">
                <button
                    onClick={() => setCalcType('savings')}
                    className={`px-6 py-2 rounded-lg font-bold transition-all whitespace-nowrap ${
                        calcType === 'savings'
                            ? 'bg-white dark:bg-finance-surface text-finance-primary dark:text-white shadow-md'
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                >
                    {t('savings_calc.tab_name', '적립식')}
                </button>
                <button
                    onClick={() => setCalcType('deposit')}
                    className={`px-6 py-2 rounded-lg font-bold transition-all whitespace-nowrap ${
                        calcType === 'deposit'
                            ? 'bg-white dark:bg-finance-surface text-finance-primary dark:text-white shadow-md'
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                >
                    {t('deposit_calc.tab_name', '거치식')}
                </button>
                <button
                    onClick={() => setCalcType('dividend')}
                    className={`px-6 py-2 rounded-lg font-bold transition-all whitespace-nowrap ${
                        calcType === 'dividend'
                            ? 'bg-white dark:bg-finance-surface text-finance-primary dark:text-white shadow-md'
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                >
                    {t('dividend_calc.tab_name', '배당 재투자')}
                </button>
            </div>

            {calcType === 'savings' && <SavingsCalculator />}
            {calcType === 'deposit' && <DepositCalculator />}
            {calcType === 'dividend' && <DividendReinvestmentCalculator />}
        </div>
    );
}
