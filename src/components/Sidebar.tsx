import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Sidebar() {
    const { t } = useTranslation();

    const menuItems = [
        { title: t('sidebar.overview', '\uAC1C\uC694 (Overview)'), path: '/overview', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
        { title: t('dashboard.us_market', '미국 시장 (US)'), path: '/us', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
        { title: t('dashboard.kr_market', '한국 시장 (KR)'), path: '/kr', icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' },
        { title: t('sidebar.map', 'ETF 맵 (ETF Map)'), path: '/map', icon: 'M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2' },
        { title: t('sidebar.calc', '투자 계산기 (Calculator)'), path: '/calc', icon: 'M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z' },
        { title: t('sidebar.insights', '인사이트 (Insights)'), path: '/insights', icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z' }
    ];

    return (
        <aside className="w-60 hidden lg:flex flex-col bg-white dark:bg-finance-surface border-r border-gray-200 dark:border-gray-800 h-screen sticky top-0 transition-all z-40">
            <div className="h-16 flex items-center justify-center px-6 border-b border-gray-200 dark:border-gray-800">
                <h1 className="text-xl font-black text-finance-primary dark:text-finance-text flex items-center tracking-tight">
                    <span className="text-finance-secondary mr-2 text-2xl">📈</span> ETF Dash
                </h1>
            </div>

            <nav className="flex-1 py-8 px-4 space-y-2 overflow-y-auto smooth-scroll">
                {menuItems.map((item, index) => (
                    <NavLink
                        key={index}
                        to={item.path}
                        className={({ isActive }: { isActive: boolean }) => `
                            flex items-center px-4 py-3.5 rounded-2xl group text-sm font-bold transition-all duration-300
                            ${isActive
                                ? 'bg-finance-primary text-white shadow-lg shadow-finance-primary/20 scale-[1.02]'
                                : 'text-gray-500 hover:bg-gray-50 hover:text-finance-primary dark:text-gray-400 dark:hover:bg-slate-800/50 dark:hover:text-finance-secondary'
                            }
                        `}
                    >
                        {({ isActive }: { isActive: boolean }) => (
                            <>
                                <svg
                                    className={`mr-3 h-5 w-5 flex-shrink-0 transition-colors duration-300 ${
                                        isActive ? 'text-white' : 'text-gray-400 group-hover:text-finance-primary dark:group-hover:text-finance-secondary'
                                    }`}
                                    fill="none" viewBox="0 0 24 24" stroke="currentColor"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={item.icon} />
                                </svg>
                                {item.title}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="p-6 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-center p-3 bg-gray-50 dark:bg-slate-800/40 rounded-2xl border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-all cursor-pointer">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-finance-primary to-blue-600 flex items-center justify-center text-white font-black text-sm shadow-inner">
                        FE
                    </div>
                    <div className="ml-3 min-w-0">
                        <p className="text-sm font-black text-gray-900 dark:text-white truncate">Finance Expert</p>
                        <p className="text-[10px] text-finance-primary dark:text-finance-secondary font-black uppercase tracking-widest">Premium User</p>
                    </div>
                </div>
            </div>
        </aside>
    );
}
