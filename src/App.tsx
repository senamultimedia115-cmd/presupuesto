/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import DashboardView from './components/views/DashboardView';
import MovementsView from './components/views/MovementsView';
import TransactionDetailView from './components/views/TransactionDetailView';
import RegisterExpenseView from './components/views/RegisterExpenseView';
import RegisterIncomeView from './components/views/RegisterIncomeView';
import AssistantDrawer from './components/AssistantDrawer';
import { RECENT_TRANSACTIONS, DAILY_EXPENSES, BUDGET_SUMMARY } from './data/mockData';
import { View, Transaction, BudgetSummary } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);
  const [monthlyBudget, setMonthlyBudget] = useState<number>(3500000);

  // Derive summary from transactions and budget state
  const summary: BudgetSummary = useMemo(() => {
    const totalSpent = transactions.reduce((acc, tx) => acc + tx.amount, 0);
    return {
      monthlyBudget: monthlyBudget,
      totalSpent: totalSpent,
      availableBalance: monthlyBudget - totalSpent,
    };
  }, [transactions, monthlyBudget]);

  const handleNavigate = (view: View) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTransaction = (id: string) => {
    setSelectedTransactionId(id);
    handleNavigate('detail');
  };

  const handleAddTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const transaction: Transaction = {
      ...newTx,
      id: Math.random().toString(36).substring(7),
    };

    // If it's an income, we also need to update the budget state 
    // to "increase" the budget as requested.
    if (newTx.type === 'income') {
      setMonthlyBudget(prev => prev + newTx.amount);
    }

    setTransactions([transaction, ...transactions]);
  };

  const handleUpdateBudget = (newBudget: number) => {
    setMonthlyBudget(newBudget);
  };

  const selectedTransaction = useMemo(() => 
    transactions.find(tx => tx.id === selectedTransactionId) || null
  , [transactions, selectedTransactionId]);

  const isBalancePositive = summary.availableBalance >= 0;

  return (
    <div className="min-h-screen bg-[#0a0f1d] font-sans text-white selection:bg-blue-500/30 selection:text-blue-200 relative overflow-hidden flex flex-col">
      {/* Mesh Background Blobs */}
      <div className="absolute top-[-100px] right-[-100px] w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-50px] left-[-50px] w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Header */}
      <header className="relative z-10 pt-10 pb-6 px-4 sm:px-6 lg:px-12">
        <div className="max-w-[1600px] mx-auto flex justify-between items-end">
          <div 
            className="cursor-pointer group"
            onClick={() => handleNavigate('dashboard')}
          >
            <h1 className="text-2xl font-bold tracking-tight text-white group-hover:text-blue-400 transition-colors">
              Mi Presupuesto Mensual
            </h1>
            <p className="text-slate-500 text-sm mt-1 font-medium">Resumen de Junio 2026</p>
          </div>
          <div className="hidden sm:block">
            <div className={`px-4 py-2 rounded-xl bg-[#151a28] border border-white/5 flex items-center gap-2 transition-colors ${!isBalancePositive ? 'border-rose-500/30 bg-rose-500/5' : ''}`}>
              <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)] ${isBalancePositive ? 'bg-emerald-500' : 'bg-rose-500 shadow-rose-500/50'}`}></div>
              <span className={`text-[10px] font-bold uppercase tracking-widest ${isBalancePositive ? 'text-slate-300' : 'text-rose-400'}`}>
                Estado: {isBalancePositive ? 'Balance Positivo' : 'Balance Negativo'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-12 pb-12 relative z-10 flex-grow">
        <AnimatePresence mode="wait">
          {currentView === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <DashboardView 
                summary={summary}
                dailyExpenses={DAILY_EXPENSES}
                recentTransactions={transactions}
                onNavigate={handleNavigate}
                onSelectTransaction={handleSelectTransaction}
                onUpdateBudget={handleUpdateBudget}
              />
            </motion.div>
          )}
          {currentView === 'movements' && (
            <motion.div
              key="movements"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <MovementsView 
                transactions={transactions}
                onNavigate={handleNavigate}
                onSelectTransaction={handleSelectTransaction}
              />
            </motion.div>
          )}
          {currentView === 'detail' && (
            <motion.div
              key="detail"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <TransactionDetailView 
                transaction={selectedTransaction}
                onNavigate={handleNavigate}
              />
            </motion.div>
          )}
          {currentView === 'register' && (
            <motion.div
              key="register"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <RegisterExpenseView 
                onNavigate={handleNavigate}
                onAddTransaction={handleAddTransaction}
              />
            </motion.div>
          )}
          {currentView === 'registerIncome' && (
            <motion.div
              key="registerIncome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <RegisterIncomeView 
                onNavigate={handleNavigate}
                onAddTransaction={handleAddTransaction}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Persistent Footer Text */}
      <div className="relative z-10 py-8 text-center">
        <p className="text-slate-700 text-[10px] font-bold uppercase tracking-[0.4em]">
          Visualización de datos simulada para fines ilustrativos
        </p>
      </div>

      <AssistantDrawer 
        onRegisterExpense={handleAddTransaction} 
        userContext={{
          name: "Senam", // Standard user name or we can extract it
          availableBalance: summary.availableBalance,
          currentDate: new Date().toISOString().split('T')[0]
        }}
      />
    </div>
  );
}

