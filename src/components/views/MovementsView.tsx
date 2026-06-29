import { motion } from 'motion/react';
import { ArrowLeft, Search } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { Transaction, View } from '../../types';

interface MovementsViewProps {
  transactions: Transaction[];
  onNavigate: (view: View) => void;
  onSelectTransaction: (id: string) => void;
}

export default function MovementsView({ 
  transactions, 
  onNavigate,
  onSelectTransaction 
}: MovementsViewProps) {
  const expenses = transactions.filter(t => t.type !== 'income');
  const hasExpenses = expenses.length > 0;

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-4">
        <button 
          onClick={() => onNavigate('dashboard')}
          className="p-2 hover:bg-white/5 rounded-xl transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-2xl font-bold text-white">Todos los Movimientos</h2>
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search size={18} className="text-slate-500" />
        </div>
        <input 
          type="text" 
          placeholder="Buscar gastos..."
          className="w-full bg-[#151a28] border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
        />
      </div>

      <div className="p-6 rounded-3xl border border-white/5 bg-[#151a28] backdrop-blur-xl min-h-[400px] flex flex-col">
        {!hasExpenses ? (
          <div className="flex-grow flex flex-col items-center justify-center text-center p-8 space-y-6">
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center">
              <LucideIcons.List size={32} className="text-slate-700" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Tus gastos van a vivir aquí</h3>
              <p className="text-slate-500 text-sm max-w-xs mx-auto">Cada vez que pagues algo, lo registras y aparece en esta lista</p>
            </div>
            <button 
              onClick={() => onNavigate('register')}
              className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-blue-900/30 transition-all active:scale-95"
            >
              Registrar gasto
            </button>
          </div>
        ) : (
          <div className="space-y-1">
            {transactions.map((tx, index) => {
              const IconComponent = (LucideIcons as any)[tx.iconName] || LucideIcons.HelpCircle;
              
              const iconColors: Record<string, string> = {
                'Alimentación': 'bg-orange-500/10 text-orange-400',
                'Transporte': 'bg-blue-500/10 text-blue-400',
                'Servicios públicos': 'bg-teal-500/10 text-teal-400',
                'Entretenimiento y ocio': 'bg-purple-500/10 text-purple-400',
                'Ropa y compras personales': 'bg-pink-500/10 text-pink-400',
              };
              const colorClass = tx.type === 'income' 
                ? 'bg-emerald-500/10 text-emerald-400'
                : iconColors[tx.category] || 'bg-slate-500/10 text-slate-400';

              return (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  onClick={() => onSelectTransaction(tx.id)}
                  className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colorClass}`}>
                      {tx.type === 'income' ? <LucideIcons.Banknote size={22} /> : <IconComponent size={22} />}
                    </div>
                    <div>
                      <p className="font-bold text-white group-hover:text-blue-400 transition-colors">{tx.description}</p>
                      <p className="text-xs text-slate-500 font-medium">{tx.date} • {tx.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold tracking-tight ${tx.type === 'income' ? 'text-emerald-400' : 'text-white'}`}>
                      {tx.type === 'income' ? '+' : ''} $ {tx.amount.toLocaleString('es-CO')}
                    </p>
                    <LucideIcons.ChevronRight size={16} className="ml-auto mt-1 text-slate-700 group-hover:text-slate-400 transition-colors" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}
