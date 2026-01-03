
import React from 'react';
import { PlanType } from '../types';

interface SidebarProps {
  currentView: string;
  setView: (view: 'dashboard' | 'statements' | 'transactions') => void;
  onLogout: () => void;
  userName: string;
  planType: PlanType;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, onLogout, userName, planType }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'fa-chart-pie' },
    { id: 'statements', label: 'Statements', icon: 'fa-file-invoice-dollar' },
    { id: 'transactions', label: 'Transactions', icon: 'fa-list-ul' },
  ];

  return (
    <aside className="w-20 md:w-64 bg-white border-r border-slate-200 flex flex-col transition-all">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
          <i className="fas fa-shield-halved text-xl"></i>
        </div>
        <span className="font-bold text-xl tracking-tight hidden md:block">FinSure</span>
      </div>

      <nav className="flex-1 mt-6 px-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id as any)}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all ${
              currentView === item.id 
                ? 'bg-indigo-50 text-indigo-700 font-semibold' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <i className={`fas ${item.icon} w-6 text-center text-lg`}></i>
            <span className="hidden md:block">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="bg-slate-50 rounded-xl p-4 mb-4 hidden md:block">
           <div className="flex items-center gap-3 mb-2">
             <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs">
                {userName.charAt(0)}
             </div>
             <div className="flex-1 min-w-0">
               <p className="text-sm font-semibold text-slate-800 truncate">{userName}</p>
               <p className="text-xs text-slate-500">{planType} Plan</p>
             </div>
           </div>
           <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div className="bg-indigo-500 h-full w-2/3"></div>
           </div>
        </div>
        
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 p-3 rounded-lg text-rose-500 hover:bg-rose-50 transition-all font-medium"
        >
          <i className="fas fa-sign-out-alt w-6 text-center text-lg"></i>
          <span className="hidden md:block">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
