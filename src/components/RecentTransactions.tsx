import { motion } from 'motion/react';
import * as LucideIcons from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency } from '../lib/utils';

interface RecentTransactionsProps {
  transactions: Transaction[];
  onViewAll?: () => void;
  onSelectTransaction?: (id: string) => void;
}

export default function RecentTransactions({ 
  transactions, 
  onViewAll,
  onSelectTransaction 
}: RecentTransactionsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4 }}
      className="p-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl flex flex-col h-full"
    >
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Últimos Movimientos</h3>
        {onViewAll && (
          <button 
            onClick={onViewAll}
            className="text-[10px] font-bold text-blue-400 uppercase tracking-widest hover:text-blue-300 transition-colors"
          >
            Ver todos
          </button>
        )}
      </div>

      <div className="space-y-4">
        {transactions.slice(0, 5).map((tx, index) => {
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
          
          const iconToUse = tx.type === 'income' ? LucideIcons.DollarSign : IconComponent;

          return (
            <motion.div
              key={tx.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => onSelectTransaction?.(tx.id)}
              className="flex items-center justify-between py-2 group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${colorClass}`}>
                  {tx.type === 'income' ? (
                    <LucideIcons.Banknote size={18} />
                  ) : (
                    <IconComponent size={18} />
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">{tx.description}</p>
                  <p className="text-[10px] text-slate-500 font-medium">{tx.date} • {tx.category}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-white'}`}>
                  {tx.type === 'income' ? '+' : ''} $ {tx.amount.toLocaleString('es-CO')}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
