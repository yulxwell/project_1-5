import React, { ReactNode } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

interface LayoutProps {
    children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    return (
        <div className="h-screen flex overflow-hidden bg-gray-50 dark:bg-finance-background transition-colors font-sans text-gray-900 dark:text-finance-text selection:bg-finance-primary selection:text-white">
            {/* Sidebar - 고정 사이드바 */}
            <Sidebar />

            {/* Main Container */}
            <div className="flex-1 flex flex-col w-0 overflow-hidden">
                {/* Top Navbar */}
                <Navbar />

                {/* Main Content Area */}
                <main className="flex-1 relative overflow-y-auto focus:outline-none scroll-smooth">
                    <div className="py-8 px-3 md:px-5">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
