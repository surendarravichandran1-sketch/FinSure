
import React, { useState, useEffect, useMemo } from 'react';
import { 
  User, Organization, Statement, Transaction, PlanType, 
  ProcessingStatus, FinancialStats 
} from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import StatementList from './components/StatementList';
import TransactionTable from './components/TransactionTable';
import AuthView from './components/AuthView';

const App: React.FC = () => {
  // --- Simulation of Persistence ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentOrg, setCurrentOrg] = useState<Organization | null>(null);
  const [statements, setStatements] = useState<Statement[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [view, setView] = useState<'dashboard' | 'statements' | 'transactions'>('dashboard');
  const [selectedStatementId, setSelectedStatementId] = useState<string | null>(null);
  const [keyword, setKeyword] = useState('Shalimar');

  // Load from localStorage for demo persistence
  useEffect(() => {
    const savedUser = localStorage.getItem('finsure_user');
    const savedOrg = localStorage.getItem('finsure_org');
    const savedStatements = localStorage.getItem('finsure_statements');
    const savedTransactions = localStorage.getItem('finsure_transactions');

    if (savedUser) setCurrentUser(JSON.parse(savedUser));
    if (savedOrg) setCurrentOrg(JSON.parse(savedOrg));
    if (savedStatements) setStatements(JSON.parse(savedStatements));
    if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
  }, []);

  // Save on state change
  useEffect(() => {
    if (currentUser) localStorage.setItem('finsure_user', JSON.stringify(currentUser));
    if (currentOrg) localStorage.setItem('finsure_org', JSON.stringify(currentOrg));
    localStorage.setItem('finsure_statements', JSON.stringify(statements));
    localStorage.setItem('finsure_transactions', JSON.stringify(transactions));
  }, [currentUser, currentOrg, statements, transactions]);

  const handleLogin = (user: User, org: Organization) => {
    setCurrentUser(user);
    setCurrentOrg(org);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentOrg(null);
    localStorage.removeItem('finsure_user');
    localStorage.removeItem('finsure_org');
  };

  const stats = useMemo<FinancialStats>(() => {
    const relevantTx = transactions;
    return relevantTx.reduce((acc, tx) => {
      acc.totalInward += tx.creditAmount;
      acc.totalOutward += tx.debitAmount;
      acc.currentBalance = tx.balance; // Simplified to the balance of the last transaction in the array
      
      const party = tx.identifiedPartyName || "Unknown";
      acc.partyWise[party] = (acc.partyWise[party] || 0) + tx.creditAmount;
      
      // Calculate UPI Outward (UPIOUT)
      // Check for UPI indicators in reference text when it's a debit
      const ref = tx.referenceText.toUpperCase();
      if (tx.debitAmount > 0 && (ref.includes('UPI') || ref.includes('UPIOUT'))) {
        acc.upiOutwardTotal += tx.debitAmount;
      }

      if (tx.isKeywordMatched) {
        acc.keywordMatchedTotal += tx.creditAmount + tx.debitAmount;
      }
      return acc;
    }, {
      totalInward: 0,
      totalOutward: 0,
      upiOutwardTotal: 0,
      currentBalance: 0,
      partyWise: {},
      keywordMatchedTotal: 0
    } as FinancialStats);
  }, [transactions]);

  if (!currentUser) {
    return <AuthView onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar 
        currentView={view} 
        setView={setView} 
        onLogout={handleLogout} 
        userName={currentUser.name}
        planType={currentUser.planType}
      />
      
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {view === 'dashboard' ? 'Financial Insights' : 
               view === 'statements' ? 'Bank Statements' : 'Transactions'}
            </h1>
            <p className="text-slate-500 text-sm">Welcome back, {currentUser.name}</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-slate-200 text-sm font-medium">
                Keyword: <span className="text-indigo-600">"{keyword}"</span>
             </div>
             <button 
               onClick={() => setView('statements')}
               className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2 shadow-md shadow-indigo-100"
             >
                <i className="fas fa-plus"></i>
                <span className="hidden md:inline">Upload Statement</span>
             </button>
          </div>
        </header>

        {view === 'dashboard' && (
          <Dashboard 
            stats={stats} 
            transactions={transactions} 
            keyword={keyword}
          />
        )}

        {view === 'statements' && (
          <StatementList 
            statements={statements} 
            onUpload={(stmt) => setStatements([stmt, ...statements])}
            onUpdateStatements={setStatements}
            onViewTransactions={(id) => {
              setSelectedStatementId(id);
              setView('transactions');
            }}
            transactions={transactions}
            onSetTransactions={setTransactions}
            keyword={keyword}
            orgId={currentOrg?.id || ''}
            userId={currentUser.id}
          />
        )}

        {view === 'transactions' && (
          <TransactionTable 
            transactions={selectedStatementId ? transactions.filter(t => t.statementId === selectedStatementId) : transactions} 
            onUpdateTransaction={(updatedTx) => {
              setTransactions(transactions.map(t => t.id === updatedTx.id ? updatedTx : t));
            }}
          />
        )}
      </main>
    </div>
  );
};

export default App;
