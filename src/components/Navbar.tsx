import { useTranslation } from 'react-i18next';
import { useDarkMode } from '../hooks/useDarkMode';
import Switch from './ui/Switch';

export default function Navbar() {
    const { i18n } = useTranslation();
    const { isDark, toggleDarkMode } = useDarkMode();

    const toggleLanguage = () => {
        const nextLng = i18n.language === 'ko' ? 'en' : 'ko';
        i18n.changeLanguage(nextLng);
    };

    return (
        <header className="h-16 flex items-center justify-between px-6 bg-white/80 dark:bg-finance-surface/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 transition-all sticky top-0 z-50">
            <div className="flex items-center">
                {/* Mobile menu button placeholder */}
                <button className="lg:hidden mr-4 text-gray-400 hover:text-finance-primary dark:text-finance-muted transition-colors">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                </button>
                <div className="flex items-baseline gap-1">
                    <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic">ETF</h2>
                    <span className="text-xl font-black text-finance-primary tracking-tighter uppercase italic">Dash</span>
                </div>
            </div>

            <div className="flex items-center space-x-6">
                {/* Language Switch */}
                <Switch 
                    checked={i18n.language === 'en'}
                    onChange={toggleLanguage}
                    leftLabel={i18n.language === 'ko' ? 'KR' : '한글'}
                    rightLabel={i18n.language === 'ko' ? 'EN' : '영어'}
                />

                <div className="h-6 w-px bg-gray-200 dark:bg-gray-800" />

                {/* Dark Mode Switch */}
                <Switch 
                    checked={isDark}
                    onChange={toggleDarkMode}
                    icon={<svg className="w-3 h-3 text-amber-500" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" /></svg>}
                    activeIcon={<svg className="w-3 h-3 text-indigo-400" fill="currentColor" viewBox="0 0 20 20"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" /></svg>}
                />
            </div>
        </header>
    );
}
