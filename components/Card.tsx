import React from 'react';

interface CardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    icon?: React.ReactNode;
    className?: string;
}

const Card: React.FC<CardProps> = ({ title, value, subtitle, icon, className = '' }) => {
    return (
        <div className={`bg-white p-3 rounded-xl shadow-md flex items-start space-x-4 space-x-reverse ${className}`}>
            {icon && (
                <div className="flex-shrink-0">
                    {icon}
                </div>
            )}
            <div>
                <p className="text-sm font-medium text-slate-500 truncate">{title}</p>
                <p className="mt-1 text-xl font-semibold text-indigo-600">{value}</p>
                {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            </div>
        </div>
    );
};

export default Card;
