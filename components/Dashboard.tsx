
import React, { useMemo } from 'react';
import { FinancialStats, Transaction } from '../types';
import KPISection from './KPISection';
import Charts from './Charts';

interface DashboardProps {
  stats: FinancialStats;
  transactions: Transaction[];
  keyword: string;
}

const Dashboard: React.FC<DashboardProps> = ({ stats, transactions, keyword }) => {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Identify Top 5 Customers (by Credit/Inward amount)
  const topCustomers = useMemo(() => {
    const customerMap: Record<string, number> = {};
    transactions.forEach(tx => {
      if (tx.creditAmount > 0) {
        const name = tx.identifiedPartyName || "Unknown";
        customerMap[name] = (customerMap[name] || 0) + tx.creditAmount;
      }
    });

    return Object.entries(customerMap)
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [transactions]);

  return (
    <div className="space-y-6">
      <KPISection stats={stats} keyword={keyword} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
             <div>
               <h3 className="font-bold text-slate-800">Cash Flow History</h3>
               <p className="text-xs text-slate-400">Comparing inward vs outward volume</p>
             </div>
             <select className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 outline-none">
                <option>Last 30 Days</option>
                <option>Last 90 Days</option>
             </select>
          </div>
          <Charts type="bar" data={transactions} />
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
           <h3 className="font-bold text-slate-800 mb-1">Top 5 Customers</h3>
           <p className="text-xs text-slate-400 mb-6">Based on total payments received</p>
           
           <div className="space-y-4">
              {topCustomers.map((customer, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    index === 0 ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{customer.name}</p>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1 overflow-hidden">
                       <div 
                         className="bg-indigo-500 h-full rounded-full" 
                         style={{ width: `${(customer.total / (topCustomers[0]?.total || 1)) * 100}%` }}
                       ></div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-900">{formatCurrency(customer.total)}</p>
                  </div>
                </div>
              ))}
              {topCustomers.length === 0 && (
                <div className="py-12 text-center">
                  <p className="text-xs text-slate-400">No customer data available.</p>
                </div>
              )}
           </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
           <div>
             <h3 className="font-bold text-slate-800">Recent Transactions</h3>
             <p className="text-xs text-slate-400">Live feed of processed bank line items</p>
           </div>
           <button className="text-indigo-600 text-sm font-semibold hover:underline">Download Report</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold tracking-widest">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Payee / Payer</th>
                <th className="px-6 py-4">Particulars</th>
                <th className="px-6 py-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {transactions.slice(0, 10).map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4 text-slate-500">{tx.transactionDate}</td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-slate-800">{tx.identifiedPartyName || "Miscellaneous"}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs text-slate-400 max-w-xs truncate" title={tx.referenceText}>
                      {tx.referenceText}
                    </div>
                  </td>
                  <td className={`px-6 py-4 text-right font-bold ${tx.creditAmount > 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                    {tx.creditAmount > 0 ? `+${formatCurrency(tx.creditAmount)}` : `-${formatCurrency(tx.debitAmount)}`}
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center text-slate-300 font-medium">
                    No transactions to show.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
