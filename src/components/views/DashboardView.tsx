import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import SummaryCards from '../SummaryCards';
import ExpensesChart from '../ExpensesChart';
import RecentTransactions from '../RecentTransactions';
import MonthProgress from '../MonthProgress';
import { Transaction, BudgetSummary, DailyExpense, View } from '../../types';

interface DashboardViewProps {
  summary: BudgetSummary;
  dailyExpenses: DailyExpense[];
  recentTransactions: Transaction[];
  onNavigate: (view: View) => void;
  onSelectTransaction: (id: string) => void;
  onUpdateBudget: (newBudget: number) => void;
}

export default function DashboardView({ 
  summary, 
  dailyExpenses, 
  recentTransactions, 
  onNavigate,
  onSelectTransaction,
  onUpdateBudget
}: DashboardViewProps) {
  const expenses = recentTransactions.filter(t => t.type !== 'income');
  const hasExpenses = expenses.length > 0;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      {/* Primary Action */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-white">Resumen Mensual</h2>
          <p className="text-slate-500 text-sm">Estado actual de tus finanzas</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button 
            onClick={() => onNavigate('registerIncome')}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 transition-all active:scale-95 text-sm"
          >
            <Plus size={18} />
            Registrar ingreso
          </button>
          <button 
            onClick={() => onNavigate('register')}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20 transition-all active:scale-95 text-sm"
          >
            <Plus size={18} />
            Registrar gasto
          </button>
        </div>
      </div>

      {/* Section 1: Summary Cards */}
      <SummaryCards summary={summary} onUpdateBudget={onUpdateBudget} />

      {/* Main Content Area */}
      {!hasExpenses ? (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="p-12 rounded-[40px] border border-white/5 bg-[#151a28] backdrop-blur-xl flex flex-col items-center text-center space-y-6"
        >
          <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-2">
            <Plus size={40} className="text-slate-700" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white mb-2">Aún no hay gastos este mes</h3>
            <p className="text-slate-500 max-w-md mx-auto">Registra el primero y empieza a ver en qué se va la plata</p>
          </div>
          <button 
            onClick={() => onNavigate('register')}
            className="bg-blue-600 hover:bg-blue-500 text-white px-10 py-4 rounded-2xl font-bold shadow-xl shadow-blue-900/40 transition-all active:scale-95"
          >
            Registrar tu primer gasto
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Side: Chart */}
          <div className="lg:col-span-8">
            <ExpensesChart data={dailyExpenses} />
          </div>
          
          {/* Right Side: Progress & Transactions */}
          <div className="lg:col-span-4 space-y-6 flex flex-col">
            <MonthProgress summary={summary} />
            <div className="flex-grow">
              <RecentTransactions 
                transactions={recentTransactions} 
                onViewAll={() => onNavigate('movements')}
                onSelectTransaction={onSelectTransaction}
              />
            </div>
          </div>
        </div>
      )}
      
      <div className="pt-4 text-center">
        <p className="text-slate-700 text-[10px] font-bold uppercase tracking-[0.4em]">
          Visualización de datos simulada para fines ilustrativos
        </p>
      </div>
    </motion.div>
  );
}
