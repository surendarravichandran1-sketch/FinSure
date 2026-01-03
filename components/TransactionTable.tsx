
import React, { useState } from 'react';
import { Transaction } from '../types';

interface TransactionTableProps {
  transactions: Transaction[];
  onUpdateTransaction: (tx: Transaction) => void;
}

const TransactionTable: React.FC<TransactionTableProps> = ({ transactions, onUpdateTransaction }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const filtered = transactions.filter(t => 
    t.referenceText.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.identifiedPartyName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="relative flex-1 max-w-lg">
           <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"></i>
           <input 
             type="text" 
             placeholder="Search payees, reference numbers, or amounts..." 
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm font-medium"
           />
        </div>
        <div className="flex items-center gap-3">
          <button className="px-6 py-3.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-2xl text-sm font-bold transition-colors border border-slate-100 flex items-center gap-2">
            <i className="fas fa-filter"></i>
            Advanced Filter
          </button>
          <button className="px-6 py-3.5 bg-slate-900 hover:bg-black text-white rounded-2xl text-sm font-bold transition-all shadow-xl shadow-slate-200 flex items-center gap-2 active:scale-95">
            <i className="fas fa-file-export"></i>
            Export XLS
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50/80 text-slate-400 text-[10px] uppercase font-black tracking-[0.2em] border-b border-slate-100">
            <tr>
              <th className="px-8 py-5">Transaction Date</th>
              <th className="px-8 py-5">Payee / Payer</th>
              <th className="px-8 py-5">Particulars / Narration</th>
              <th className="px-8 py-5 text-right">Debit (-)</th>
              <th className="px-8 py-5 text-right">Credit (+)</th>
              <th className="px-8 py-5 text-right">Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filtered.map((tx) => (
              <tr key={tx.id} className={`hover:bg-indigo-50/20 transition-all group ${tx.isKeywordMatched ? 'bg-amber-50/30' : ''}`}>
                <td className="px-8 py-6 text-slate-500 font-bold whitespace-nowrap">{tx.transactionDate}</td>
                <td className="px-8 py-6">
                  <div className="flex flex-col">
                    <input 
                      type="text"
                      value={tx.identifiedPartyName}
                      onChange={(e) => onUpdateTransaction({ ...tx, identifiedPartyName: e.target.value })}
                      className="bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-500 focus:bg-white outline-none w-full py-1 text-slate-900 font-bold rounded-sm transition-all"
                    />
                    <span className="text-[10px] text-slate-400 font-medium">Extracted Name</span>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <div className="flex items-center gap-3 max-w-sm group">
                    <span className="truncate text-slate-600 font-medium italic" title={tx.referenceText}>{tx.referenceText}</span>
                    {tx.isKeywordMatched && (
                      <span className="shrink-0 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[9px] font-black uppercase tracking-tighter">Matched</span>
                    )}
                  </div>
                </td>
                <td className="px-8 py-6 text-right font-bold text-slate-900">
                  {tx.debitAmount > 0 ? formatCurrency(tx.debitAmount) : '-'}
                </td>
                <td className="px-8 py-6 text-right font-black text-emerald-600">
                  {tx.creditAmount > 0 ? `+${formatCurrency(tx.creditAmount)}` : '-'}
                </td>
                <td className="px-8 py-6 text-right font-bold text-slate-400">
                  {formatCurrency(tx.balance)}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
               <tr>
                 <td colSpan={6} className="px-8 py-24 text-center">
                   <div className="flex flex-col items-center gap-2">
                     <i className="fas fa-search text-slate-200 text-4xl mb-2"></i>
                     <p className="text-slate-400 font-bold">No results for "{searchTerm}"</p>
                     <button onClick={() => setSearchTerm('')} className="text-indigo-600 text-sm font-bold hover:underline">Clear Search</button>
                   </div>
                 </td>
               </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <div className="p-8 bg-slate-50/50 border-t border-slate-100 text-xs text-slate-400 flex justify-between items-center font-bold">
         <p>Showing {filtered.length} of {transactions.length} record{transactions.length !== 1 ? 's' : ''}</p>
         <div className="flex gap-2">
            <button className="px-4 py-2 flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors">Prev</button>
            <button className="px-4 py-2 flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors">Next</button>
         </div>
      </div>
    </div>
  );
};

export default TransactionTable;
