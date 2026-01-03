
import React from 'react';
import { FinancialStats } from '../types';

interface KPIProps {
  stats: FinancialStats;
  keyword: string;
}

const KPISection: React.FC<KPIProps> = ({ stats, keyword }) => {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const cards = [
    {
      label: 'Total Inward',
      value: stats.totalInward,
      icon: 'fa-arrow-trend-up',
      color: 'emerald',
      bgColor: 'bg-emerald-500',
      textColor: 'text-emerald-600',
      lightBg: 'bg-emerald-50'
    },
    {
      label: 'Total Outward',
      value: stats.totalOutward,
      icon: 'fa-arrow-trend-down',
      color: 'rose',
      bgColor: 'bg-rose-500',
      textColor: 'text-rose-600',
      lightBg: 'bg-rose-50'
    },
    {
      label: 'UPI Outward',
      value: stats.upiOutwardTotal,
      icon: 'fa-qrcode',
      color: 'violet',
      bgColor: 'bg-violet-500',
      textColor: 'text-violet-600',
      lightBg: 'bg-violet-50'
    },
    {
      label: 'Current Balance',
      value: stats.currentBalance,
      icon: 'fa-wallet',
      color: 'indigo',
      bgColor: 'bg-indigo-500',
      textColor: 'text-indigo-600',
      lightBg: 'bg-indigo-50'
    },
    {
      label: `Keyword: ${keyword}`,
      value: stats.keywordMatchedTotal,
      icon: 'fa-magnifying-glass-dollar',
      color: 'amber',
      bgColor: 'bg-amber-500',
      textColor: 'text-amber-600',
      lightBg: 'bg-amber-50'
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {cards.map((card, idx) => (
        <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
          <div className="flex items-center justify-between mb-4">
            <div className={`${card.lightBg} ${card.textColor} w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-transform group-hover:scale-110`}>
              <i className={`fas ${card.icon}`}></i>
            </div>
            <div className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded border border-slate-100 uppercase tracking-widest">
              Live
            </div>
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium mb-1">{card.label}</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">
                {formatCurrency(card.value)}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default KPISection;
