import React from 'react';

interface SwitchProps {
    checked: boolean;
    onChange: () => void;
    leftLabel?: string;
    rightLabel?: string;
    icon?: React.ReactNode;
    activeIcon?: React.ReactNode;
}

export default function Switch({ checked, onChange, leftLabel, rightLabel, icon, activeIcon }: SwitchProps) {
    return (
        <div className="flex items-center gap-2">
            {leftLabel && <span className="text-[10px] font-black text-gray-500 dark:text-gray-400 tracking-tighter uppercase">{leftLabel}</span>}
            <button
                type="button"
                onClick={onChange}
                className={`
                    relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent 
                    transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-finance-primary/30
                    ${checked ? 'bg-finance-primary' : 'bg-gray-200 dark:bg-slate-700'}
                `}
            >
                <span
                    className={`
                        pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 
                        transition duration-200 ease-in-out flex items-center justify-center
                        ${checked ? 'translate-x-5' : 'translate-x-0'}
                    `}
                >
                    <div className="text-[10px]">
                        {checked ? (activeIcon || icon) : icon}
                    </div>
                </span>
            </button>
            {rightLabel && <span className="text-[10px] font-black text-gray-500 dark:text-gray-400 tracking-tighter uppercase">{rightLabel}</span>}
        </div>
    );
}
