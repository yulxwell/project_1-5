import { useTranslation } from 'react-i18next';

interface AdBannerProps {
    type: 'horizontal' | 'rectangle';
}

export default function AdBanner({ type }: AdBannerProps) {
    const { i18n } = useTranslation();
    const isKo = i18n.language === 'ko';
    
    const bannerTitle = isKo ? (isKo ? 'Kakao AdFit' : 'Google AdSense') : 'Google AdSense';
    const isAdsDisabled = false; // logic to disable ads if needed

    if (isAdsDisabled) return null;

    return (
        <div className={`relative overflow-hidden bg-gray-50 dark:bg-slate-800/50 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl flex items-center justify-center transition-all animate-pulse ${
            type === 'horizontal' ? 'min-h-[100px] w-full' : 'min-h-[250px] w-full'
        }`}>
            <div className="text-center">
                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">Advertisement</p>
                <p className="text-sm font-bold text-gray-500 dark:text-gray-400">{bannerTitle}</p>
                <div className="mt-2 text-[9px] text-gray-400 dark:text-gray-600">
                    {isKo ? '맞춤형 광고가 로딩 중입니다...' : 'Targeted ad is loading...'}
                </div>
            </div>
            
            {/* Visual Flair */}
            <div className="absolute top-0 right-0 p-1">
                <div className="w-2 h-2 rounded-full bg-gray-200 dark:bg-gray-700"></div>
            </div>
        </div>
    );
}
