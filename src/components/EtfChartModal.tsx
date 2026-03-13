import Modal from './ui/Modal';
import AdvancedTradingViewChart from './charts/AdvancedTradingViewChart';
import type { EtfInfo } from '../data/etfDatabase';

interface EtfChartModalProps {
    isOpen: boolean;
    onClose: () => void;
    etf: EtfInfo | null;
}

export default function EtfChartModal({ isOpen, onClose, etf }: EtfChartModalProps) {
    if (!etf) return null;

    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            title={`${etf.symbol} - ${etf.market === 'US' ? etf.nameEn : etf.name}`}
        >
            <div className="w-full h-[600px]">
                <AdvancedTradingViewChart 
                    symbol={etf.symbol} 
                    indexName={etf.market === 'US' ? etf.nameEn : etf.name}
                    initialData={etf.historicalData}
                />
            </div>
            
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-3xl border border-gray-100 dark:border-gray-700/50">
                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Market</p>
                    <h4 className="text-xl font-black mt-1 text-slate-900 dark:text-white">{etf.market}</h4>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-3xl border border-gray-100 dark:border-gray-700/50">
                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Theme</p>
                    <h4 className="text-xl font-black mt-1 text-slate-900 dark:text-white">{etf.theme}</h4>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-3xl border border-gray-100 dark:border-gray-700/50">
                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Type</p>
                    <h4 className="text-xl font-black mt-1 text-slate-900 dark:text-white">{etf.direction} {etf.leverage}x</h4>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-3xl border border-gray-100 dark:border-gray-700/50">
                    <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Yield</p>
                    <h4 className="text-xl font-black mt-1 text-slate-900 dark:text-white">{etf.dividendYield}%</h4>
                </div>
            </div>
        </Modal>
    );
}
